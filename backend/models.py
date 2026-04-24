from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from database import Base

class LandRecord(Base):
    __tablename__ = "land_records"

    id = Column(Integer, primary_key=True, index=True)
    survey_no = Column(Integer, index=True)
    village = Column(String, index=True)
    district = Column(String, index=True)
    owner = Column(String)
    ownership_changes = Column(Integer)
    latitude = Column(Float)
    longitude = Column(Float)

class CaseRecord(Base):
    __tablename__ = "case_records"

    id = Column(Integer, primary_key=True, index=True)
    survey_no = Column(Integer, index=True)
    case_id = Column(String)
    case_type = Column(String)
    status = Column(String)
    severity = Column(String)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class SearchHistory(Base):
    __tablename__ = "search_history"

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String, index=True)
    village = Column(String)
    survey_no = Column(Integer)
    risk_score = Column(Integer)
    searched_at = Column(DateTime(timezone=True), server_default=func.now())
