from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.schemas import ValidationRequest, ValidationResponse, AnalysisResult
import random
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = FastAPI(title="EmBuddy API")

# CORS Configuration - Load from environment
cors_origins = os.getenv("CORS_ORIGINS", "*")
# Parse comma-separated origins if not wildcard
if cors_origins != "*":
    cors_origins = [origin.strip() for origin in cors_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for the widget
app.mount("/widget", StaticFiles(directory="app/static"), name="widget")

@app.post("/api/validate", response_model=ValidationResponse)
async def validate_text(request: ValidationRequest):
    # Dummy logic for POC
    if not request.text:
        raise HTTPException(status_code=400, detail="Text is required")
    
    # Simulate processing
    score = random.randint(60, 95)
    is_fact = score > 75
    
    return ValidationResponse(
        status="success",
        message="Analysis complete",
        analysis=AnalysisResult(
            credibility_score=score,
            is_fact=is_fact,
            sentiment="Neutral" if 40 < score < 60 else ("Positive" if score >= 60 else "Negative"),
            sources=[
                "https://example.com/source1",
                "https://trusted-news.org/article"
            ]
        )
    )

@app.get("/")
async def root():
    return {"message": "EmBuddy API is running"}
