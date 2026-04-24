from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, SessionLocal
import models
import pandas as pd
import os

# Create all tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LandDNA AI API",
    description="Predictive Legal Intelligence for Land Parcels",
    version="1.0.0"
)

# CORS — allow both local and Vercel frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import routes
from routes import auth, land, risk
app.include_router(auth.router)
app.include_router(land.router)
app.include_router(risk.router)

# Load CSV data into database on startup
def load_csv_to_db():
    db = SessionLocal()

    existing = db.query(models.LandRecord).first()
    if existing:
        print("Data already loaded.")
        db.close()
        return

    print("Loading CSV data into database...")

    base = os.path.dirname(__file__)
    data_path = os.path.join(base, "data")

    try:
        land_df = pd.read_csv(os.path.join(data_path, "land_records.csv"))
        for _, row in land_df.iterrows():
            record = models.LandRecord(
                survey_no=int(row["survey_no"]),
                village=str(row["village"]),
                district=str(row["district"]) if "district" in row and pd.notna(row["district"]) else None,
                owner=str(row["owner"]),
                ownership_changes=int(row["ownership_changes"]),
                latitude=float(row["latitude"]),
                longitude=float(row["longitude"])
            )
            db.add(record)

        case_df = pd.read_csv(os.path.join(data_path, "case_records.csv"))
        for _, row in case_df.iterrows():
            record = models.CaseRecord(
                survey_no=int(row["survey_no"]),
                case_id=str(row["case_id"]),
                case_type=str(row["case_type"]) if "case_type" in row and pd.notna(row["case_type"]) else None,
                status=str(row["status"]),
                severity=str(row["severity"])
            )
            db.add(record)

        db.commit()
        print(f"Loaded {len(land_df)} land records and {len(case_df)} case records.")

    except Exception as e:
        print(f"Error loading data: {e}")

    finally:
        db.close()

load_csv_to_db()

@app.get("/")
def root():
    return {
        "message": "LandDNA AI API is running",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
