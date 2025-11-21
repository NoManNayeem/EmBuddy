# EmBuddy

> Lightweight fact-checking companion that ships as an embeddable widget backed by a FastAPI microservice.

EmBuddy lets any third-party site drop in a floating widget (`embed.js`) that analyzes text snippets for credibility. This proof-of-concept runs a FastAPI backend with a single `/api/validate` endpoint and a polished widget experience powered by vanilla JavaScript, CSS, and the Shadow DOM so host styles never leak in.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Features](#features)
3. [Repository Layout](#repository-layout)
4. [Quick Start](#quick-start)
5. [Usage Tutorial](#usage-tutorial)
6. [API Reference](#api-reference)
7. [Data Contracts](#data-contracts)
8. [Mermaid Diagrams](#mermaid-diagrams)
9. [Development Notes](#development-notes)
10. [Deployment & Production Checklist](#deployment--production-checklist)

---

## Architecture Overview

- **Widget**: `app/static/embed.js` injects a floating launcher + modal UI into any host page, loads its own stylesheet (`styles.css`), and communicates with the backend via `fetch`.
- **API Service**: `FastAPI` app (`app/main.py`) exposes `/api/validate` and serves widget assets at `/widget/*` via `StaticFiles`.
- **Schemas**: `pydantic` models (`app/schemas.py`) define validation for requests/responses.
- **Demo Hosts**: `app/static/demo.html` and `third_web.html` show how an external site can integrate the widget.
- **Containerization**: `Dockerfile` + `docker-compose.yml` let you run the service with hot reload and file mounting.

---

## Features

- 🔒 **Shadow DOM Widget** – Isolated styles, drag-free injection, and zero conflicts with host CSS.
- ⚡ **Instant Feedback** – Calls `/api/validate` to return a credibility score, sentiment, and curated sources.
- 🧩 **One-Line Embed** – Drop `<script src="https://your-domain/widget/embed.js"></script>` into any page.
- 🛠️ **FastAPI Backend** – Typed request/response validation, CORS enabled for prototyping, and static asset hosting.
- 📦 **Docker Ready** – Single command spin-up with live reload for quick demos.

---

## Repository Layout

```text
.
├── app
│   ├── main.py              # FastAPI application entry point
│   ├── schemas.py           # Pydantic models
│   └── static
│       ├── embed.js         # Widget bootstrapper
│       ├── styles.css       # Widget styling
│       └── demo.html        # Hosted demo page
├── docker-compose.yml       # Local container stack
├── Dockerfile               # Uvicorn image definition
├── requirements.txt         # Python dependencies
└── third_web.html           # Standalone marketing/landing mock
```

---

## Quick Start

### Prerequisites

- Python **3.11**
- `pip` + `virtualenv` (optional but recommended)
- Docker (optional, for containerized runs)

### Local Development

```bash
git clone https://github.com/NoManNayeem/EmBuddy.git
cd EmBuddy
python3 -m venv .venv && source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

- Mounts the repo into `/app` for live-editing.
- Exposes the API and widget assets at `http://localhost:8000`.

---

## Usage Tutorial

1. **Run the API** using one of the quick start methods.
2. **Open the demo host**:
   - `python -m http.server` from the project root, then browse to `http://localhost:8000/widget/demo.html`, or
   - Open `third_web.html` directly in your browser to see a marketing-style landing page that loads the widget from `http://localhost:8000/widget/embed.js`.
3. **Integrate into any site**:

   ```html
   <!-- Insert near the end of your <body> -->
   <script src="http://localhost:8000/widget/embed.js"></script>
   ```

4. **Trigger an analysis** by clicking the floating launcher, pasting text, and pressing **Analyze Text**. A score, sentiment badge, and sourced links will render inside the widget.

---

## API Reference

| Method | Endpoint        | Description                            |
| ------ | --------------- | -------------------------------------- |
| POST   | `/api/validate` | Analyze arbitrary text for credibility |

### Example Request

```bash
curl -X POST http://localhost:8000/api/validate \
  -H "Content-Type: application/json" \
  -d '{"text": "The ISS orbits Earth every 90 minutes."}'
```

### Example Response

```json
{
  "status": "success",
  "message": "Analysis complete",
  "analysis": {
    "credibility_score": 84,
    "is_fact": true,
    "sentiment": "Positive",
    "sources": [
      "https://example.com/source1",
      "https://trusted-news.org/article"
    ]
  }
}
```

> **Note:** For the current POC, response values are randomly generated to mimic an ML model. Replace the logic inside `app/main.py` with real inference or retrieval when ready.

---

## Data Contracts

- **ValidationRequest**
  - `text`: `string` (required) – Body content to validate.
  - `source_url`: `string | null` – Optional reference link.
- **AnalysisResult**
  - `credibility_score`: `int`
  - `is_fact`: `bool`
  - `sentiment`: `string`
  - `sources`: `string[]`
- **ValidationResponse**
  - `status`: `string`
  - `message`: `string`
  - `analysis`: `AnalysisResult`

---

## Mermaid Diagrams

### System Architecture

```mermaid
graph LR
    A[Host Website] -- loads --> B[embed.js widget]
    B -- Shadow DOM UI --> C[User]
    B -- POST /api/validate --> D[FastAPI Service]
    D -- Static mount --> E[/app/static/styles.css/]
    D -- Randomized scoring --> F[(Analysis Logic)]
    D -- JSON response --> B
    B -- Results + sources --> C
```

### Request Lifecycle

```mermaid
sequenceDiagram
    participant User
    participant Widget
    participant API as FastAPI
    participant Logic as Analysis Logic

    User->>Widget: Paste text + click Analyze
    Widget->>API: POST /api/validate {text, source_url?}
    API->>Logic: Generate score, sentiment, sources
    Logic-->>API: AnalysisResult
    API-->>Widget: ValidationResponse
    Widget-->>User: Display score + badge + sources
```

---

## Development Notes

- **CORS** is intentionally open (`allow_origins=["*"]`) for demos. Restrict this before production.
- **Logging**: FastAPI + Uvicorn already output structured logs; add custom instrumentation where real models/integrations live.
- **Styling**: Widget styles live in `app/static/styles.css`. Update with caution to preserve glassmorphism visuals and responsiveness.
- **Testing**: Add `pytest` + API contract tests before shipping beyond POC.

---

## Deployment & Production Checklist

- [ ] Replace random scoring with deterministic or ML-backed logic.
- [ ] Add authentication/authorization for API usage.
- [ ] Serve over HTTPS with proper certificates.
- [ ] Tighten CORS + rate limiting.
- [ ] Externalize secrets/config using environment variables.
- [ ] Add CI (lint, type check, tests) before auto-deploying.
- [ ] Set up monitoring for API latency and widget errors.

---

Happy fact-checking! 🎯

