from groq import Groq
import os
import json
import re

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def extract_claims(text):

    prompt = f"""
Extract the most important, atomic, and verifiable factual statements from the text below.
Ignore opinions and conversational filler. Re-write the claims so they are fully self-contained sentences (e.g., replace pronouns with the actual entities).

Return a JSON object containing a SINGLE key "claims" mapped to a list of strings. Do not use markdown formatting.
Example:
{{"claims": ["Apple Inc. was founded in 1976.", "The Eiffel Tower is located in Paris."]}}

Text:
{text}
"""

    # Retry up to 3 times on failure
    for attempt in range(3):
        try:
            print(f"[claim_agent] Attempt {attempt + 1}: calling Groq API...")

            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0,
                response_format={"type": "json_object"},
                timeout=60,  # explicit timeout
            )

            content = response.choices[0].message.content
            print(f"[claim_agent] Raw response: {content[:200]}")

            match = re.search(r'\{.*\}', content, re.DOTALL)
            data = json.loads(match.group(0)) if match else json.loads(content.strip())

            claims_list = data.get("claims", [])
            print(f"[claim_agent] ✅ Extracted {len(claims_list)} claims")

            parsed = []
            for c in claims_list:
                if isinstance(c, dict):
                    val = list(c.values())[0] if c.values() else ""
                    parsed.append(str(val))
                else:
                    parsed.append(str(c))
            return parsed

        except Exception as e:
            print(f"[claim_agent] ❌ Attempt {attempt + 1} failed: {type(e).__name__}: {e}")
            if attempt < 2:
                import time
                print(f"[claim_agent] Retrying in 3 seconds...")
                time.sleep(3)

    print("[claim_agent] All attempts failed, returning empty list")
    return []