import os
import asyncio
from dotenv import load_dotenv
load_dotenv()

from orchestrator.agent_graph import run_pipeline

import uvicorn

async def cli_main():
    query = input("Enter your query: ")

    final_result = None
    # ✅ FIX: run_pipeline is an async generator, must be consumed with async for
    async for step in run_pipeline(query):
        print(f"[{step.get('status', '?')}]", step.get("claim", ""))
        if step.get("status") == "complete":
            final_result = step

    if final_result:
        print("\nGenerated Answer:\n")
        print(final_result["answer"])
        print("\nHallucination Score:\n")
        print(final_result["score"])
    else:
        print("Pipeline did not complete successfully.")

if __name__ == "__main__":
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)