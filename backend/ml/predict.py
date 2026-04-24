import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import os

_model = None
_land_df = None
_case_df = None

def load_data():
    global _land_df, _case_df
    base = os.path.dirname(os.path.dirname(__file__))
    data_path = os.path.join(base, "data")
    _land_df = pd.read_csv(os.path.join(data_path, "land_records.csv"))
    _case_df = pd.read_csv(os.path.join(data_path, "case_records.csv"))
    return _land_df, _case_df

def calculate_risk(ownership_changes: int, cases_df: pd.DataFrame) -> int:
    score = 0
    if ownership_changes >= 5:
        score += 25
    elif ownership_changes >= 3:
        score += 15
    else:
        score += 5

    for _, case in cases_df.iterrows():
        if case["status"] == "Active":
            score += 30
        if case["severity"] == "High":
            score += 25
        elif case["severity"] == "Medium":
            score += 15
        else:
            score += 5

    return min(score, 100)

def train_model(land_df: pd.DataFrame, case_df: pd.DataFrame):
    features = []
    labels = []

    for _, row in land_df.iterrows():
        sno = row["survey_no"]
        oc = row["ownership_changes"]
        cases = case_df[case_df["survey_no"] == sno]
        total_c = len(cases)
        active_c = len(cases[cases["status"] == "Active"])
        high_sev = 1 if not cases.empty and "High" in cases["severity"].values else 0
        med_sev = 1 if not cases.empty and "Medium" in cases["severity"].values else 0

        rule_score = calculate_risk(oc, cases)

        if rule_score >= 60:
            label = 2
        elif rule_score >= 30:
            label = 1
        else:
            label = 0

        features.append([oc, total_c, active_c, high_sev, med_sev])
        labels.append(label)

    X = np.array(features)
    y = np.array(labels)

    if len(set(y)) < 2:
        return None

    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X, y)
    return clf

def get_model():
    global _model, _land_df, _case_df
    if _model is None:
        land_df, case_df = load_data()
        _model = train_model(land_df, case_df)
    return _model, _land_df, _case_df

def predict_risk(ownership_changes, total_cases, active_cases, high_sev, med_sev):
    model, _, _ = get_model()
    if model is None:
        return 1, "Moderate Risk", 50.0

    features = np.array([[ownership_changes, total_cases, active_cases, high_sev, med_sev]])
    label = int(model.predict(features)[0])
    confidence = float(np.max(model.predict_proba(features)[0])) * 100
    label_text = ["Low Risk", "Moderate Risk", "High Risk"][label]
    return label, label_text, confidence

def detect_anomalies(ownership_changes, case_data, village, land_df):
    anomalies = []

    if ownership_changes >= 4:
        anomalies.append(f"Rapid ownership transfers ({ownership_changes} times) detected")

    if not case_data.empty and ownership_changes >= 2:
        anomalies.append("Legal case pattern detected after recent ownership change")

    village_records = land_df[land_df["village"] == village]
    if not village_records.empty:
        village_avg = village_records["ownership_changes"].mean()
        if ownership_changes > village_avg * 1.5:
            anomalies.append(f"Ownership changes ({ownership_changes}) above village average ({village_avg:.1f})")

    if not case_data.empty:
        high_count = len(case_data[case_data["severity"] == "High"])
        if high_count >= 2:
            anomalies.append(f"{high_count} high-severity cases — abnormal concentration")

    return anomalies

def get_neighbours(survey_no, land_df, case_df):
    neighbours = []
    nearby = [survey_no - 2, survey_no - 1, survey_no + 1, survey_no + 2]

    for n in nearby:
        row = land_df[land_df["survey_no"] == n]
        if not row.empty:
            oc = int(row.iloc[0]["ownership_changes"])
            cases = case_df[case_df["survey_no"] == n]
            score = calculate_risk(oc, cases)
            neighbours.append({
                "survey_no": n,
                "owner": row.iloc[0]["owner"],
                "risk_score": score
            })

    return neighbours
