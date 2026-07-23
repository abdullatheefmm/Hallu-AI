from tools.tavily_search import search

def retrieve_evidence(claim):

    results = search(claim)

    evidence = []

    for r in results:
        evidence.append({
            "content": r["content"],
            "url": r["url"]
        })

    return evidence