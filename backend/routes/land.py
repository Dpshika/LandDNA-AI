from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import models, schemas
from database import get_db
from ml.predict import (
    calculate_risk, predict_risk, detect_anomalies,
    get_neighbours, get_model
)

router = APIRouter(prefix="/land", tags=["Land Records"])

@router.get("/search", response_model=schemas.RiskResponse)
def search_land(
    village: str = Query(..., description="Village name"),
    survey_no: int = Query(..., description="Survey number"),
    db: Session = Depends(get_db)
):
    # Find land record
    land = db.query(models.LandRecord).filter(
        models.LandRecord.survey_no == survey_no,
        models.LandRecord.village.ilike(village)
    ).first()

    if not land:
        raise HTTPException(status_code=404, detail="Land record not found")

    # Get cases
    cases = db.query(models.CaseRecord).filter(
        models.CaseRecord.survey_no == survey_no
    ).all()

    # Convert to dataframe-like for ML
    import pandas as pd
    case_list = [{"status": c.status, "severity": c.severity} for c in cases]
    case_df = pd.DataFrame(case_list) if case_list else pd.DataFrame(columns=["status","severity"])

    ownership_changes = land.ownership_changes
    total_cases = len(cases)
    active_cases = len([c for c in cases if c.status == "Active"])
    high_sev = 1 if any(c.severity == "High" for c in cases) else 0
    med_sev = 1 if any(c.severity == "Medium" for c in cases) else 0

    # Risk calculations
    risk_score = calculate_risk(ownership_changes, case_df)

    if risk_score < 30:
        risk_label = "LOW RISK"
    elif risk_score < 60:
        risk_label = "MODERATE RISK"
    else:
        risk_label = "HIGH RISK"

    # ML prediction
    ml_label, ml_prediction, ml_confidence = predict_risk(
        ownership_changes, total_cases, active_cases, high_sev, med_sev
    )

    # Fraud flags
    fraud_flags = []
    if ownership_changes >= 5:
        fraud_flags.append("Frequent ownership transfers detected")
    if active_cases >= 2:
        fraud_flags.append("Multiple active legal disputes")
    if high_sev:
        fraud_flags.append("High severity dispute detected")

    # Reasons
    reasons = []
    if ownership_changes >= 3:
        reasons.append(f"Ownership transferred {ownership_changes} times")
    if active_cases > 0:
        reasons.append(f"{active_cases} active legal case(s) on record")
    if high_sev:
        reasons.append("High severity legal dispute present")

    # Anomaly detection
    _, land_df, _ = get_model()
    anomalies = detect_anomalies(ownership_changes, case_df, village, land_df)

    # Neighbours
    _, land_df_full, case_df_full = get_model()
    neighbours = get_neighbours(survey_no, land_df_full, case_df_full)

    # Cases output
    cases_out = [schemas.CaseRecordOut(
        survey_no=c.survey_no,
        case_id=c.case_id,
        case_type=c.case_type,
        status=c.status,
        severity=c.severity
    ) for c in cases]

    return schemas.RiskResponse(
        survey_no=land.survey_no,
        village=land.village,
        district=land.district,
        owner=land.owner,
        ownership_changes=ownership_changes,
        latitude=land.latitude,
        longitude=land.longitude,
        risk_score=risk_score,
        risk_label=risk_label,
        legal_stability=100 - risk_score,
        ml_prediction=ml_prediction,
        ml_confidence=round(ml_confidence, 1),
        fraud_flags=fraud_flags,
        anomalies=anomalies,
        reasons=reasons,
        neighbours=neighbours,
        cases=cases_out
    )

@router.get("/villages", response_model=List[str])
def get_villages(db: Session = Depends(get_db)):
    villages = db.query(models.LandRecord.village).distinct().all()
    return [v[0] for v in villages]

@router.get("/districts", response_model=List[str])
def get_districts(db: Session = Depends(get_db)):
    districts = db.query(models.LandRecord.district).distinct().all()
    return [d[0] for d in districts if d[0]]

@router.get("/villages-by-district", response_model=List[str])
def get_villages_by_district(district: str, db: Session = Depends(get_db)):
    villages = db.query(models.LandRecord.village).filter(
        models.LandRecord.district.ilike(district)
    ).distinct().all()
    return [v[0] for v in villages]
