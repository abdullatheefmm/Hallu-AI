import asyncio
from agents.generator_agent import generate_answer
from agents.claim_agent import extract_claims
from agents.retrieval_agent import retrieve_evidence
from agents.factcheck_agent import fact_check
from agents.judge_agent import judge

async def run_pipeline(query):
    try:
        yield {"status": "generating_answer"}
        answer = generate_answer(query)

        yield {"status": "extracting_claims"}
        claims = extract_claims(answer)

        results = []
        global_sources = []

        for idx, claim in enumerate(claims):
            yield {
                "status": "retrieving_evidence",
                "claim": claim,
                "claim_index": idx,
                "total_claims": len(claims),
            }
            evidence = retrieve_evidence(claim)

            yield {
                "status": "fact_checking",
                "claim": claim,
                "claim_index": idx,
                "total_claims": len(claims),
            }
            verdict = await fact_check(claim, evidence)

            # Build global citation list
            claim_citations = []
            for src in verdict.get("sources", []):
                url = src["url"]
                if url not in [s["url"] for s in global_sources]:
                    global_sources.append({"url": url, "id": len(global_sources) + 1})
                src_id = next(s["id"] for s in global_sources if s["url"] == url)
                if src_id not in claim_citations:
                    claim_citations.append(src_id)

            # Inject citation markers into answer
            if verdict["verdict"] == "SUPPORTED" and claim_citations:
                citation_str = "".join([f" [{cid}]" for cid in claim_citations])
                answer = answer.replace(claim, f"{claim}{citation_str}")

            results.append(verdict)

            # ✅ NEW: emit fact_checked event so frontend can render progressively
            yield {
                "status": "fact_checked",
                "claim": claim,
                "claim_index": idx,
                "total_claims": len(claims),
                "verdict": verdict,
            }

        yield {"status": "calculating_score"}
        score = judge(results)

        yield {
            "status": "complete",
            "query": query,
            "answer": answer,
            "claims": claims,
            "results": results,
            "score": score,
            "global_sources": global_sources,
        }

    except Exception as e:
        print(f"Pipeline error: {type(e).__name__}: {e}")
        yield {"status": "error", "detail": str(e)}