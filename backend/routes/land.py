from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
import models, schemas
import os
import pandas as pd
from database import get_db
from ml.predict import (
    calculate_risk, predict_risk, detect_anomalies,
    get_neighbours, get_model
)
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors

router = APIRouter(prefix="/land", tags=["Land Records"])

def generate_pdf_file(village, survey_no, risk_score, ml_prediction,
                      ml_confidence, ownership_changes, total_cases,
                      active_cases, highest_severity, fraud_flags,
                      reasons, anomalies, legal_stability, risk_label, owner):

    import tempfile
    temp_dir = tempfile.gettempdir()
    file_name = os.path.join(temp_dir, f"LandDNA_Report_{survey_no}.pdf")
    c = canvas.Canvas(file_name, pagesize=A4)
    w, h = A4

    # Header
    c.setFillColor(colors.HexColor("#0f2447"))
    c.rect(0, h - 90, w, 90, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 20)
    c.drawString(40, h - 40, "LandDNA AI — Legal Intelligence Report")
    c.setFont("Helvetica", 9)
    c.setFillColor(colors.HexColor("#40a9ff"))
    c.drawString(40, h - 58, "Digital Legal DNA for Land Parcels | Powered by AI & ML")
    c.setFillColor(colors.white)
    c.setFont("Helvetica", 9)
    c.drawString(40, h - 75, f"Village: {village}   |   Survey No: {survey_no}   |   Owner: {owner}")

    # Risk Score Block
    y = h - 140
    c.setFillColor(colors.HexColor("#f5f7fa"))
    c.rect(0, y - 20, w, 60, fill=1, stroke=0)

    c.setFont("Helvetica-Bold", 28)
    if risk_score < 30:
        c.setFillColor(colors.HexColor("#34c759"))
    elif risk_score < 60:
        c.setFillColor(colors.HexColor("#ff9f0a"))
    else:
        c.setFillColor(colors.HexColor("#ff453a"))
    c.drawString(40, y + 18, f"Risk Score: {risk_score}/100")

    c.setFont("Helvetica", 11)
    c.setFillColor(colors.HexColor("#333"))
    c.drawString(40, y - 8,
        f"Classification: {risk_label}   |   ML: {ml_prediction} ({ml_confidence}%)   |   Stability: {legal_stability}%")

    # DNA Summary
    y2 = y - 60
    c.setFillColor(colors.HexColor("#0f2447"))
    c.setFont("Helvetica-Bold", 13)
    c.drawString(40, y2, "Land DNA Summary")

    items = [
        ("Ownership Changes", str(ownership_changes)),
        ("Total Cases", str(total_cases)),
        ("Active Cases", str(active_cases)),
        ("Highest Severity", str(highest_severity))
    ]

    for i, (k, v) in enumerate(items):
        cx = 40 + (i % 2) * 255
        cy = y2 - 30 - (i // 2) * 48
        c.setFillColor(colors.HexColor("#eef2f7"))
        c.roundRect(cx, cy - 8, 235, 38, 5, fill=1, stroke=0)
        c.setFillColor(colors.HexColor("#888"))
        c.setFont("Helvetica", 8)
        c.drawString(cx + 10, cy + 20, k.upper())
        c.setFillColor(colors.HexColor("#0f2447"))
        c.setFont("Helvetica-Bold", 13)
        c.drawString(cx + 10, cy + 4, v)

    # Fraud Detection
    y3 = y2 - 115
    c.setFillColor(colors.HexColor("#0f2447"))
    c.setFont("Helvetica-Bold", 13)
    c.drawString(40, y3, "Fraud Pattern Detection")

    if fraud_flags:
        c.setFillColor(colors.HexColor("#fff0ef"))
        box_h = 14 + len(fraud_flags) * 18
        c.roundRect(40, y3 - box_h, 500, box_h, 5, fill=1, stroke=0)
        c.setFillColor(colors.HexColor("#ff453a"))
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, y3 - 10, "POTENTIAL FRAUD RISK DETECTED")
        for i, f in enumerate(fraud_flags):
            c.setFillColor(colors.HexColor("#333"))
            c.setFont("Helvetica", 9)
            c.drawString(50, y3 - 24 - i * 16, f"• {f}")
    else:
        c.setFillColor(colors.HexColor("#efffef"))
        c.roundRect(40, y3 - 28, 500, 24, 5, fill=1, stroke=0)
        c.setFillColor(colors.HexColor("#34c759"))
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, y3 - 13, "No fraud patterns detected")

    # AI Explanation
    y4 = y3 - 100
    c.setFillColor(colors.HexColor("#0f2447"))
    c.setFont("Helvetica-Bold", 13)
    c.drawString(40, y4, "AI Risk Explanation")
    for i, r in enumerate(reasons):
        c.setFillColor(colors.HexColor("#333"))
        c.setFont("Helvetica", 10)
        c.drawString(50, y4 - 18 - i * 16, f"• {r}")

    # Anomalies
    y5 = y4 - 80
    c.setFillColor(colors.HexColor("#0f2447"))
    c.setFont("Helvetica-Bold", 13)
    c.drawString(40, y5, "AI Anomaly Detection")
    if anomalies:
        for i, a in enumerate(anomalies):
            c.setFillColor(colors.HexColor("#333"))
            c.setFont("Helvetica", 10)
            c.drawString(50, y5 - 18 - i * 16, f"• {a}")
    else:
        c.setFillColor(colors.HexColor("#333"))
        c.setFont("Helvetica", 10)
        c.drawString(50, y5 - 18, "No anomalies detected")

    # ML Prediction box
    y6 = y5 - 80
    c.setFillColor(colors.HexColor("#eeedfe"))
    c.roundRect(40, y6 - 30, 500, 50, 5, fill=1, stroke=0)
    c.setFillColor(colors.HexColor("#3c3489"))
    c.setFont("Helvetica-Bold", 10)
    c.drawString(50, y6 + 10, "ML-Based Predictive Risk Assessment")
    c.setFont("Helvetica", 9)
    c.drawString(50, y6 - 6, f"Random Forest prediction: {ml_prediction} | Confidence: {ml_confidence}%")
    c.drawString(50, y6 - 20, "Based on ownership patterns, case history and severity across all parcels.")

    # Footer
    c.setFillColor(colors.HexColor("#0f2447"))
    c.rect(0, 0, w, 36, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica", 8)
    c.drawString(40, 13, "Generated by LandDNA AI — Predictive Legal Intelligence Platform")
    c.drawRightString(w - 40, 13, "For reference only. Consult a legal expert before transaction.")

    c.save()
    return file_name


@router.get("/report")
def download_report(
    village: str = Query(...),
    survey_no: int = Query(...),
    db: Session = Depends(get_db)
):
    try:
        land = db.query(models.LandRecord).filter(
            models.LandRecord.survey_no == survey_no,
            models.LandRecord.village.ilike(village)
        ).first()

        if not land:
            raise HTTPException(status_code=404, detail="Land record not found")

        cases = db.query(models.CaseRecord).filter(
            models.CaseRecord.survey_no == survey_no
        ).all()

        case_list = [{"status": c.status, "severity": c.severity} for c in cases]
        case_df = pd.DataFrame(case_list) if case_list else pd.DataFrame(columns=["status", "severity"])

        ownership_changes = land.ownership_changes
        total_cases = len(cases)
        active_cases = len([c for c in cases if c.status == "Active"])
        high_sev = 1 if any(c.severity == "High" for c in cases) else 0
        med_sev = 1 if any(c.severity == "Medium" for c in cases) else 0
        highest_severity = case_df["severity"].value_counts().idxmax() if not case_df.empty else "None"

        risk_score = calculate_risk(ownership_changes, case_df)
        risk_label = "LOW RISK" if risk_score < 30 else "MODERATE RISK" if risk_score < 60 else "HIGH RISK"
        legal_stability = 100 - risk_score

        ml_label, ml_prediction, ml_confidence = predict_risk(
            ownership_changes, total_cases, active_cases, high_sev, med_sev
        )

        fraud_flags = []
        if ownership_changes >= 5:
            fraud_flags.append("Frequent ownership transfers detected")
        if active_cases >= 2:
            fraud_flags.append("Multiple active legal disputes")
        if high_sev:
            fraud_flags.append("High severity dispute detected")

        reasons = []
        if ownership_changes >= 3:
            reasons.append(f"Ownership transferred {ownership_changes} times")
        if active_cases > 0:
            reasons.append(f"{active_cases} active legal case(s) on record")
        if high_sev:
            reasons.append("High severity legal dispute present")

        _, land_df, _ = get_model()
        anomalies = detect_anomalies(ownership_changes, case_df, village, land_df)

        pdf_path = generate_pdf_file(
            village=village,
            survey_no=survey_no,
            risk_score=risk_score,
            ml_prediction=ml_prediction,
            ml_confidence=round(ml_confidence, 1),
            ownership_changes=ownership_changes,
            total_cases=total_cases,
            active_cases=active_cases,
            highest_severity=highest_severity,
            fraud_flags=fraud_flags,
            reasons=reasons,
            anomalies=anomalies,
            legal_stability=legal_stability,
            risk_label=risk_label,
            owner=land.owner
        )

        return FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename=f"LandDNA_Report_{survey_no}.pdf"
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"PDF generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")


@router.get("/search", response_model=schemas.RiskResponse)
def search_land(
    village: str = Query(..., description="Village name"),
    survey_no: int = Query(..., description="Survey number"),
    db: Session = Depends(get_db)
):
    land = db.query(models.LandRecord).filter(
        models.LandRecord.survey_no == survey_no,
        models.LandRecord.village.ilike(village)
    ).first()

    if not land:
        raise HTTPException(status_code=404, detail="Land record not found")

    cases = db.query(models.CaseRecord).filter(
        models.CaseRecord.survey_no == survey_no
    ).all()

    case_list = [{"status": c.status, "severity": c.severity} for c in cases]
    case_df = pd.DataFrame(case_list) if case_list else pd.DataFrame(columns=["status", "severity"])

    ownership_changes = land.ownership_changes
    total_cases = len(cases)
    active_cases = len([c for c in cases if c.status == "Active"])
    high_sev = 1 if any(c.severity == "High" for c in cases) else 0
    med_sev = 1 if any(c.severity == "Medium" for c in cases) else 0

    risk_score = calculate_risk(ownership_changes, case_df)

    if risk_score < 30:
        risk_label = "LOW RISK"
    elif risk_score < 60:
        risk_label = "MODERATE RISK"
    else:
        risk_label = "HIGH RISK"

    ml_label, ml_prediction, ml_confidence = predict_risk(
        ownership_changes, total_cases, active_cases, high_sev, med_sev
    )

    fraud_flags = []
    if ownership_changes >= 5:
        fraud_flags.append("Frequent ownership transfers detected")
    if active_cases >= 2:
        fraud_flags.append("Multiple active legal disputes")
    if high_sev:
        fraud_flags.append("High severity dispute detected")

    reasons = []
    if ownership_changes >= 3:
        reasons.append(f"Ownership transferred {ownership_changes} times")
    if active_cases > 0:
        reasons.append(f"{active_cases} active legal case(s) on record")
    if high_sev:
        reasons.append("High severity legal dispute present")

    _, land_df_full, case_df_full = get_model()
    anomalies = detect_anomalies(ownership_changes, case_df, village, land_df_full)
    neighbours = get_neighbours(survey_no, land_df_full, case_df_full)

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
