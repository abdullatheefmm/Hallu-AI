from tavily import TavilyClient
import os
from dotenv import load_dotenv

load_dotenv()

tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

def search(query, max_results=5):
    results = tavily.search(query=query, max_results=max_results)

    docs = []
    for r in results["results"]:
        docs.append({
            "title": r["title"],
            "content": r["content"],
            "url": r["url"]
        })

    return docs