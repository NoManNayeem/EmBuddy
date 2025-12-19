# EmBuddy

> Lightweight fact-checking companion that ships as an embeddable widget backed by a FastAPI microservice.

EmBuddy lets any third-party site drop in a floating widget (`embed.js`) that analyzes text snippets for credibility. This proof-of-concept runs a FastAPI backend with a single `/api/validate` endpoint and a polished widget experience powered by vanilla JavaScript, CSS, and the Shadow DOM so host styles never leak in.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Features](#features)
3. [Repository Layout](#repository-layout)
4. [Quick Start](#quick-start)
5. [Configuration](#configuration)
6. [Usage Tutorial](#usage-tutorial)
7. [API Reference](#api-reference)
8. [Data Contracts](#data-contracts)
9. [Environment Variables](#environment-variables)
10. [Mermaid Diagrams](#mermaid-diagrams)
11. [Development Notes](#development-notes)
12. [Deployment & Production Checklist](#deployment--production-checklist)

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
- 📱 **Responsive Design** – Automatically adapts to device dimensions with configurable width and height.
- ⚙️ **Configurable** – Customize widget dimensions and API URL via data attributes or global config object.
- 🛠️ **FastAPI Backend** – Typed request/response validation, CORS enabled for prototyping, and static asset hosting.
- 📦 **Docker Ready** – Single command spin-up with live reload for quick demos.
- 🔐 **Environment-Based Config** – Manage configuration via `.env` files for different environments.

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
├── .env.example             # Environment variables template
├── .env                     # Local environment config (gitignored)
└── third_web.html           # Standalone marketing/landing mock
```

---

## Quick Start

### Prerequisites

- Python **3.11**
- `pip` + `virtualenv` (optional but recommended)
- Docker (optional, for containerized runs)

### Local Development

1. **Clone and set up environment:**

```bash
git clone https://github.com/NoManNayeem/EmBuddy.git
cd EmBuddy
cp .env.example .env  # Copy and customize environment variables
python3 -m venv .venv && source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

2. **Run the application:**

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Docker Compose

1. **Set up environment file:**

```bash
cp .env.example .env  # Customize as needed
```

2. **Start the service:**

```bash
docker compose up --build
```

- Mounts the repo into `/app` for live-editing.
- Loads environment variables from `.env` file.
- Exposes the API and widget assets at `http://localhost:8000` (or port specified in `.env`).

---

## Configuration

The EmBuddy widget can be configured in multiple ways to customize its appearance and behavior.

### Widget Configuration Methods

The widget supports configuration through two methods (in priority order):

1. **Data Attributes** (Highest Priority) - Set directly on the script tag
2. **Global Config Object** - Set via `window.EmBuddyConfig` before loading the script
3. **Default Values** - Fallback if no configuration is provided

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `width` | number | `380` | Widget width in pixels (desktop) |
| `height` | number | `550` | Widget height in pixels (desktop) |
| `apiBaseUrl` | string | Auto-detected | Base URL for the EmBuddy API |

### Example: Data Attributes

```html
<!-- Configure via data attributes -->
<script 
    src="http://localhost:8000/widget/embed.js"
    data-width="400"
    data-height="600"
    data-api-url="http://localhost:8000">
</script>
```

### Example: Global Config Object

```html
<!-- Set configuration before loading the script -->
<script>
    window.EmBuddyConfig = {
        width: 400,
        height: 600,
        apiBaseUrl: 'http://localhost:8000'
    };
</script>
<script src="http://localhost:8000/widget/embed.js"></script>
```

### Responsive Behavior

The widget automatically adapts to different screen sizes:

- **Desktop (≥ 768px)**: Uses configured or default fixed dimensions
- **Mobile (< 768px)**: Automatically adjusts to fit the viewport:
  - Maximum width: 90% of viewport width (`90vw`)
  - Maximum height: 90% of viewport height (`90vh`)
  - Maintains aspect ratio and prevents overflow

The widget also responds to window resize events, updating its dimensions dynamically.

---

## Usage Tutorial

1. **Run the API** using one of the quick start methods.
2. **Open the demo host**:
   - `python -m http.server` from the project root, then browse to `http://localhost:8000/widget/demo.html`, or
   - Open `third_web.html` directly in your browser to see a marketing-style landing page that loads the widget from `http://localhost:8000/widget/embed.js`.
3. **Integrate into any site**:

   **Basic Integration:**
   ```html
   <!-- Insert near the end of your <body> -->
   <script src="http://localhost:8000/widget/embed.js"></script>
   ```

   **With Custom Dimensions:**
   ```html
   <script 
       src="http://localhost:8000/widget/embed.js"
       data-width="450"
       data-height="650">
   </script>
   ```

   **With Full Configuration:**
   ```html
   <script>
       window.EmBuddyConfig = {
           width: 450,
           height: 650,
           apiBaseUrl: 'http://localhost:8000'
       };
   </script>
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

## Environment Variables

EmBuddy uses environment variables for configuration. Copy `.env.example` to `.env` and customize the values for your environment.

### Available Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `API_BASE_URL` | `http://localhost:8000` | Base URL for the API service (used by widget) |
| `API_PORT` | `8000` | Port number for the FastAPI server |
| `CORS_ORIGINS` | `*` | Comma-separated list of allowed CORS origins. Use `*` for development, specific domains for production |
| `ENVIRONMENT` | `development` | Environment mode: `development` or `production` |

### Example `.env` File

```bash
# API Configuration
API_BASE_URL=http://localhost:8000
API_PORT=8000

# CORS Configuration (production example)
CORS_ORIGINS=https://example.com,https://another-site.com

# Environment
ENVIRONMENT=production
```

### Production Configuration

For production deployments:

1. Set `CORS_ORIGINS` to specific allowed domains (comma-separated)
2. Set `ENVIRONMENT=production`
3. Update `API_BASE_URL` to your production domain
4. Ensure `.env` is not committed to version control (already in `.gitignore`)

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

- **CORS**: Configure via `CORS_ORIGINS` environment variable. Defaults to `*` for development. Restrict to specific domains in production.
- **Widget Configuration**: The widget automatically detects configuration from data attributes or `window.EmBuddyConfig`. API URL is auto-detected from the script source if not specified.
- **Responsive Design**: Widget uses CSS custom properties and media queries for responsive behavior. Breakpoint is set at 768px.
- **Environment Variables**: All configuration is externalized via `.env` file. Use `.env.example` as a template.
- **Logging**: FastAPI + Uvicorn already output structured logs; add custom instrumentation where real models/integrations live.
- **Styling**: Widget styles live in `app/static/styles.css`. Update with caution to preserve glassmorphism visuals and responsiveness.
- **Testing**: Add `pytest` + API contract tests before shipping beyond POC.

---

## Deployment & Production Checklist

- [ ] Replace random scoring with deterministic or ML-backed logic.
- [ ] Add authentication/authorization for API usage.
- [ ] Serve over HTTPS with proper certificates.
- [x] Tighten CORS + rate limiting (CORS configurable via env vars).
- [x] Externalize secrets/config using environment variables.
- [ ] Add CI (lint, type check, tests) before auto-deploying.
- [ ] Set up monitoring for API latency and widget errors.

---

Happy fact-checking! 🎯

