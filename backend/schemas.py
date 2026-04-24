from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# ── Land Schemas ──────────────────────────

class LandRecordOut(BaseModel):
    survey_no: int
    village: str
    district: Optional[str] = None
    owner: str
    ownership_changes: int
    latitude: float
    longitude: float

    class Config:
        from_attributes = True

# ── Case Schemas ──────────────────────────

class CaseRecordOut(BaseModel):
    survey_no: int
    case_id: str
    case_type: Optional[str] = None
    status: str
    severity: str

    class Config:
        from_attributes = True

# ── Risk Schemas ──────────────────────────

class NeighbourRisk(BaseModel):
    survey_no: int
    owner: str
    risk_score: int

class RiskResponse(BaseModel):
    survey_no: int
    village: str
    district: Optional[str] = None
    owner: str
    ownership_changes: int
    latitude: float
    longitude: float
    risk_score: int
    risk_label: str
    legal_stability: int
    ml_prediction: str
    ml_confidence: float
    fraud_flags: List[str]
    anomalies: List[str]
    reasons: List[str]
    neighbours: List[NeighbourRisk]
    cases: List[CaseRecordOut]

# ── Auth Schemas ──────────────────────────

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True

class TokenOut(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

# ── Search History ────────────────────────

class SearchHistoryOut(BaseModel):
    id: int
    village: str
    survey_no: int
    risk_score: int
    searched_at: datetime

    class Config:
        from_attributes = True
