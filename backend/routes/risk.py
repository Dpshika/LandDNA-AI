from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db

router = APIRouter(prefix="/history", tags=["Search History"])

@router.post("/save")
def save_search(
    user_email: str,
    village: str,
    survey_no: int,
    risk_score: int,
    db: Session = Depends(get_db)
):
    history = models.SearchHistory(
        user_email=user_email,
        village=village,
        survey_no=survey_no,
        risk_score=risk_score
    )
    db.add(history)
    db.commit()
    return {"message": "Search saved"}

@router.get("/user", response_model=List[schemas.SearchHistoryOut])
def get_user_history(
    email: str = Query(...),
    db: Session = Depends(get_db)
):
    history = db.query(models.SearchHistory).filter(
        models.SearchHistory.user_email == email
    ).order_by(models.SearchHistory.searched_at.desc()).limit(20).all()
    return history
