# 🧬 HalluAI 2.0: Master Project Anatomy & Architecture Deep-Dive

This document is the definitive, nook-and-corner reference guide for **HalluAI 2.0** — an advanced, agentic fact-checking and hallucination detection engine. Every backend pipeline step, AI agent, tool, database model, and frontend React component is thoroughly documented here.

---

## 📂 1. Repository Topology

```text
HalluAI2/
├── agents/                       # LangGraph AI Agent Ecosystem
│   ├── __init__.py
│   ├── claim_agent.py            # Deconstructs input text into verifiable claims
│   ├── retrieval_agent.py        # Orchestrates web searches for external evidence
│   ├── judge_agent.py            # Evaluates source reliability & evidence weight
│   ├── factcheck_agent.py        # Performs NLI cross-examination & verdict scoring
│   └── generator_agent.py        # Synthesizes final grounded answer & report
├── orchestrator/                 # Workflow State Machine
│   ├── __init__.py
│   └── agent_graph.py            # LangGraph StateGraph pipeline definition
├── tools/                        # External API Integrations
│   ├── __init__.py
│   └── tavily_search.py          # Real-time Tavily search API client
├── frontend/                     # React + Vite Single Page Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── HeroSection.jsx    # Header & project value proposition
│   │   │   ├── QueryInput.jsx     # Text & PDF file upload prompt bar
│   │   │   ├── ResultsDisplay.jsx # Live SSE step tracker & verdict scorecard
│   │   │   ├── HistorySidebar.jsx # MongoDB analysis history drawer
│   │   │   └── ThemeContext.jsx   # Light/Dark Cyberpunk theme provider
│   │   ├── App.jsx               # Root SPA state & EventSource listener
│   │   ├── App.css               # Cyberpunk styling & glassmorphism
│   │   ├── index.css             # Tailwind/CSS root variables
│   │   └── main.jsx              # React DOM mounting entry point
│   ├── index.html                # HTML document root
│   ├── package.json              # Frontend NPM scripts & dependencies
│   └── vite.config.js            # Vite bundler configuration
├── main.py                       # CLI Runner & Uvicorn Server Launcher
├── api.py                        # FastAPI REST & Server-Sent Events (SSE) Server
├── database.py                   # Async MongoDB Motor Client
├── requirements.txt              # Backend Python dependencies
├── test_tavily.py                # Tavily API verification test script
└── .env                          # API keys (TAVILY_API_KEY, MONGO_URI, OPENAI/etc)
```

---

## ⚙️ 2. Backend Modules & LangGraph Orchestration

### 🌐 API Gateway (`api.py` & `main.py`)
*   **`main.py`**: Serves dual roles. Can execute interactive CLI debugging (`async for step in run_pipeline(query)`) or launch the production REST server via `uvicorn.run("api:app", port=8000)`.
*   **`api.py`**: Exposes FastAPI endpoints:
    *   `POST /analyze`: Synchronous full-pipeline execution returning final hallucination score.
    *   `GET /stream`: Real-time **Server-Sent Events (SSE)** endpoint (`EventSourceResponse`). Streams live agent execution states to the frontend UI.
    *   `POST /upload`: Handles PDF (`PyPDF2`) and raw `.txt` file uploads, extracting text before triggering the verification pipeline.
    *   `GET /history`: Retrieves recent audit records from MongoDB.

### 🕸️ Workflow Engine (`orchestrator/agent_graph.py`)
Defines an asynchronous LangGraph **StateGraph** state machine. The state dict passes between specialized agents:
$$\text{Query/Document} \longrightarrow \text{Claim Agent} \longrightarrow \text{Retrieval Agent} \longrightarrow \text{Judge Agent} \longrightarrow \text{Factcheck Agent} \longrightarrow \text{Generator Agent}$$

### 🤖 Specialized AI Agents (`agents/`)
1.  **`claim_agent.py`**: Analyzes vague or complex user prompts. Extracts factual, atomic claims requiring empirical verification.
2.  **`retrieval_agent.py`**: Takes atomic claims and invokes external tools (`tavily_search.py`) to scrape real-time web citations and evidence articles.
3.  **`judge_agent.py`**: Reviews retrieved evidence URLs. Scopes out bias, domain authority, and relevance to filter out unreliable internet chatter.
4.  **`factcheck_agent.py`**: The core verification engine. Runs Natural Language Inference (NLI) comparing extracted claims against judged evidence. Assigns verdicts (`Supported`, `Contradicted`, `Unverified`) and computes an overall **Hallucination Probability Score (0–100%)**.
5.  **`generator_agent.py`**: Formats the final human-readable response, attaching global citation sources and confidence scorecards.

### 🛠️ Tool & Data Layers
*   **`tools/tavily_search.py`**: Wrapper for the Tavily AI Search API, optimized for LLM RAG pipelines.
*   **`database.py`**: Uses asynchronous `motor.motor_asyncio` to persist query histories, extracted claims, global sources, and final hallucination scores into MongoDB (`halluai_db.history`).

---

## 💻 3. Frontend Architecture (`frontend/`)

Built on **React 18** and **Vite**, featuring real-time SSE streaming updates and cyberpunk aesthetics.

*   **`App.jsx`**: Manages active search queries, document upload blobs, and connects to the `GET /stream` SSE endpoint to parse live JSON step payloads.
*   **`QueryInput.jsx`**: Multimodal prompt bar supporting direct typing or drag-and-drop PDF uploads.
*   **`ResultsDisplay.jsx`**: Dynamic scorecard widget rendering live step indicators (`[complete]`, `[fact_checking]`), verified claims, contradiction warnings, and the final Hallucination Gauge meter.
*   **`HistorySidebar.jsx`**: Fetches stored historical verifications from `GET /history` allowing users to reload previous report states.
*   **`ThemeContext.jsx`**: Provides seamless light/dark mode switching across UI glass cards.

---

## 🔄 4. Execution Flow Trace

1. **User Request**: User submits text or PDF via `QueryInput.jsx`.
2. **API Handshake**: Frontend opens SSE connection to `GET /stream?query=...`.
3. **Claim Extraction**: `claim_agent.py` isolates verifiable claims. (SSE emits step update).
4. **Evidence Gathering**: `retrieval_agent.py` searches web via Tavily.
5. **Source Filtering**: `judge_agent.py` discards low-quality URLs.
6. **Cross-Examination**: `factcheck_agent.py` evaluates claims vs evidence $\rightarrow$ calculates Hallucination Score.
7. **Storage**: `database.py` asynchronously inserts record into MongoDB.
8. **UI Rendering**: `ResultsDisplay.jsx` updates gauge meter and displays source citations.

---

## 🚀 5. Commands to Run HalluAI 2.0

### Backend Server (FastAPI API on Port 8000)
```powershell
# 1. Activate the Python virtual environment
.\.venv\Scripts\activate

# 2. Start the API server
python main.py
# (Or alternatively: uvicorn api:app --reload --host 0.0.0.0 --port 8000)
```

### Frontend Development Server (React on Port 5173)
```powershell
cd frontend
npm install
npm run dev
```

### MongoDB Requirement
Ensure MongoDB is running locally (`mongodb://localhost:27017`) or configure `MONGO_URI` in your `.env` file.
