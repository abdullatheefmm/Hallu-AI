def judge(results):

    total = len(results)

    supported = sum(1 for r in results if r["verdict"] == "SUPPORTED")
    refuted = sum(1 for r in results if r["verdict"] == "REFUTED")
    unknown = sum(1 for r in results if r["verdict"] == "NOT_ENOUGH_INFO")

    # Hallucination score: REFUTED = full hallucination, NOT_ENOUGH_INFO = half (unverifiable)
    if total > 0:
        hallucination_score = (refuted + (unknown * 0.5)) / total
    else:
        hallucination_score = 0

    return {
        "supported": supported,
        "refuted": refuted,
        "unknown": unknown,
        "hallucination_score": hallucination_score
    }