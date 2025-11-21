from pydantic import BaseModel
from typing import List, Optional

class ValidationRequest(BaseModel):
    text: str
    source_url: Optional[str] = None

class AnalysisResult(BaseModel):
    credibility_score: int
    is_fact: bool
    sentiment: str
    sources: List[str]

class ValidationResponse(BaseModel):
    status: str
    analysis: AnalysisResult
    message: str
