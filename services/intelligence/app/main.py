
from fastapi import FastAPI
from datetime import datetime, timezone
from pydantic import BaseModel
from typing import Optional

app = FastAPI(
    title="ClientSphere Intelligence Service",
    description="Sales intelligence, lead processing and analytics API",
    version="1.0.0"
)


# Health endpoints
@app.get("/")
def root():
    return {
        "success": True,
        "service": "ClientSphere Intelligence",
        "message": "Intelligence service is running"
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "service": "intelligence",
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


# Lead scoring models
class LeadScoringInput(BaseModel):
    firstName: str
    lastName: str
    email: Optional[str] = None
    phone: Optional[str] = None
    source: Optional[str] = "OTHER"


class LeadScoringOutput(BaseModel):
    score: int
    category: str
    factors: list[str]


# Lead scoring endpoint
@app.post("/score-lead", response_model=LeadScoringOutput)
def score_lead(lead: LeadScoringInput):
    score = 20
    factors = []

    if lead.email:
        score += 20
        factors.append("Email available")

    if lead.phone:
        score += 15
        factors.append("Phone available")

    if lead.source == "REFERRAL":
        score += 25
        factors.append("Referral lead")
    elif lead.source == "LINKEDIN":
        score += 20
        factors.append("LinkedIn lead")
    elif lead.source == "WEBSITE":
        score += 15
        factors.append("Website lead")

    if lead.firstName and lead.lastName:
        score += 10
        factors.append("Complete name")

    score = min(score, 100)

    category = (
        "HOT" if score >= 70
        else "WARM" if score >= 40
        else "COLD"
    )

    return {
        "score": score,
        "category": category,
        "factors": factors
    }
