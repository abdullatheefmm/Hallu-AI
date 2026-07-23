import motor.motor_asyncio
import os
from datetime import datetime

MONGO_URL = os.getenv("MONGO_URI", "mongodb://localhost:27017")

try:
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL, serverSelectionTimeoutMS=2000)
    db = client.halluai_db
    history_collection = db.history
    db_available = True
except Exception as e:
    print(f"Warning: Could not connect to MongoDB. History will not be saved. {e}")
    db_available = False

async def save_analysis(query: str, result: dict, source_type: str = "text"):
    if not db_available:
        return None

    document = {
        "query": query,
        "source_type": source_type,
        # ✅ FIX: also store answer and claims so history view works
        "answer": result.get("answer", ""),
        "claims": result.get("claims", []),
        "results": result.get("results", []),
        "score": result.get("score", {}),
        "global_sources": result.get("global_sources", []),
        "created_at": datetime.now(),
    }

    try:
        res = await history_collection.insert_one(document)
        return str(res.inserted_id)
    except Exception as e:
        print(f"DB Insert Error: {e}")
        return None

async def get_history(limit: int = 10):
    if not db_available:
        return []

    try:
        cursor = history_collection.find().sort("created_at", -1).limit(limit)
        docs = await cursor.to_list(length=limit)
        for doc in docs:
            doc["_id"] = str(doc["_id"])
            if "created_at" in doc:
                doc["created_at"] = doc["created_at"].isoformat()
        return docs
    except Exception as e:
        print(f"DB Fetch Error: {e}")
        return []