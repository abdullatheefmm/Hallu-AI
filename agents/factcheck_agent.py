import asyncio
import re
from groq import AsyncGroq
import os
import json
from collections import Counter

client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))

# Panel: 3 members with strict, balanced prompting
# Two different model families to draw from separate token pools
PANEL = [
    ("llama-3.3-70b-versatile", 0,   "llama-3.3-70b-strict"),
    ("llama-3.1-8b-instant",   0,   "llama-3.1-8b-strict"),
    ("llama-3.3-70b-versatile", 0,   "llama-3.3-70b-skeptic"),
]

# Two different prompts: one balanced, one skeptical
PROMPT_BALANCED = (
    "You are a precise fact-checking expert. Evaluate whether the claim is directly "
    "supported by the evidence provided.\n\n"
    "Rules:\n"
    "- Return SUPPORTED only if the evidence DIRECTLY and EXPLICITLY confirms the claim.\n"
    "- Return REFUTED if the evidence contradicts the claim.\n"
    "- Return NOT_ENOUGH_INFO if the evidence is indirect, vague, or does not specifically address the claim.\n\n"
    "Be strict: partial evidence or general topic overlap is NOT enough for SUPPORTED.\n\n"
    "Claim: {claim}\n\nEvidence:\n{context}\n\n"
    "Respond ONLY with JSON: {{\"verdict\": \"SUPPORTED\"|\"REFUTED\"|\"NOT_ENOUGH_INFO\", \"confidence\": 0.0-1.0}}"
)

PROMPT_SKEPTIC = (
    "You are a skeptical fact-checker. Your job is to find flaws and gaps in claims.\n\n"
    "Rules:\n"
    "- Return SUPPORTED only if the evidence contains a DIRECT, SPECIFIC statement confirming this exact claim.\n"
    "- Return REFUTED if any evidence contradicts the claim.\n"
    "- Return NOT_ENOUGH_INFO if the evidence only partially covers the claim, or discusses the topic generally without confirming the specific assertion.\n\n"
    "Default to NOT_ENOUGH_INFO when uncertain. Only SUPPORTED if crystal clear.\n\n"
    "Claim: {claim}\n\nEvidence:\n{context}\n\n"
    "Respond ONLY with JSON: {{\"verdict\": \"SUPPORTED\"|\"REFUTED\"|\"NOT_ENOUGH_INFO\", \"confidence\": 0.0-1.0}}"
)

# Map each panel member to their prompt style
PANEL_PROMPTS = [PROMPT_BALANCED, PROMPT_BALANCED, PROMPT_SKEPTIC]


async def query_model(model_name: str, prompt: str, temperature: float = 0, retries: int = 3):
    for attempt in range(retries):
        try:
            response = await client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": prompt}],
                temperature=temperature,
                response_format={"type": "json_object"},
            )
            content = response.choices[0].message.content
            print(f"[{model_name}] response: {content[:120]}")

            match = re.search(r'\{.*\}', content, re.DOTALL)
            result = json.loads(match.group(0)) if match else json.loads(content.strip())
            return result

        except Exception as e:
            err = str(e)
            print(f"[{model_name}] Attempt {attempt+1} ERROR: {type(e).__name__}: {err[:120]}")

            if "rate_limit_exceeded" in err or "429" in err:
                wait = 20
                m = re.search(r'try again in (\d+)m(\d+\.?\d*)s', err)
                if m:
                    wait = int(m.group(1)) * 60 + float(m.group(2)) + 2
                else:
                    m2 = re.search(r'try again in (\d+\.?\d*)s', err)
                    if m2:
                        wait = float(m2.group(1)) + 2
                print(f"[{model_name}] Rate limited — waiting {wait:.0f}s...")
                await asyncio.sleep(wait)
            elif attempt < retries - 1:
                await asyncio.sleep(3)

    print(f"[{model_name}] All retries exhausted — defaulting to NOT_ENOUGH_INFO")
    return {"verdict": "NOT_ENOUGH_INFO", "confidence": 0}


async def fact_check(claim, evidence):
    context = "\n".join([str(e.get("content", "")) for e in evidence])

    results = []
    display_names = []

    for i, (model_name, temp, display_name) in enumerate(PANEL):
        prompt_template = PANEL_PROMPTS[i]
        prompt = prompt_template.format(claim=claim, context=context)

        res = await query_model(model_name, prompt, temperature=temp)
        results.append(res)
        display_names.append(display_name)
        await asyncio.sleep(1)

    verdicts = [res.get("verdict", "NOT_ENOUGH_INFO") for res in results]
    confidences = [res.get("confidence", 0) for res in results]

    print(f"All verdicts: {verdicts}")

    # Majority vote — with 3 members, 2/3 wins
    verdict_counts = Counter(verdicts)
    final_verdict = verdict_counts.most_common(1)[0][0]

    matching_confidences = [confidences[i] for i, v in enumerate(verdicts) if v == final_verdict]
    final_conf = sum(matching_confidences) / len(matching_confidences) if matching_confidences else 0

    return {
        "verdict": final_verdict,
        "confidence": final_conf,
        "sources": [{"url": e["url"]} for e in evidence],
        "model_breakdown": dict(zip(display_names, verdicts)),
    }