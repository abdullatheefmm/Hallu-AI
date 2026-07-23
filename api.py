import os
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, UploadFile, File, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import PyPDF2
import io
import json
from sse_starlette.sse import EventSourceResponse
from orchestrator.agent_graph import run_pipeline
from database import save_analysis, get_history

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str

@app.post("/analyze")
async def analyze_query(request: QueryRequest):
    result = None
    async for step in run_pipeline(request.query):
        if step.get("status") == "complete":
            result = step

    if result:
        await save_analysis(request.query, result, "text")
        return result
    raise HTTPException(status_code=500, detail="Pipeline failed to complete")

@app.get("/stream")
async def stream_query(request: Request, query: str):
    async def event_generator():
        try:
            async for step in run_pipeline(query):
                if await request.is_disconnected():
                    break

                if step.get("status") == "complete":
                    await save_analysis(query, step, "text")

                # ✅ Skip yielding the large "fact_checked" verdict inside SSE
                # to avoid double-sending — frontend uses it for live updates only
                yield json.dumps(step)

        except Exception as e:
            yield json.dumps({"status": "error", "detail": str(e)})

    return EventSourceResponse(event_generator())

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    text = ""
    try:
        content = await file.read()

        if file.filename.endswith(".pdf"):
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        elif file.filename.endswith(".txt"):
            text = content.decode("utf-8")
        else:
            raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported")

        if not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract any text from the document")

        result = None
        async for step in run_pipeline(text):
            if step.get("status") == "complete":
                result = step

        if result:
            await save_analysis(file.filename, result, "document")
            return result
        raise HTTPException(status_code=500, detail="Pipeline failed to complete")

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
async def get_analyses_history():
    history = await get_history()
    return {"history": history}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)