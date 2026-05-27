from __future__ import annotations
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Any
from .core_config import settings
from .models import DoctorRegisterRequest, DoctorLoginRequest, DoctorCaseCreate, DoctorCaseUpdate, SessionCreate, SessionFinish
from .services.story_ai import generate_story
from .services.session_service import (
    create_doctor, update_doctor, doctor_login, get_doctor, list_doctors, 
    create_case, list_cases, get_case, update_case, delete_case,
    create_session, get_session, delete_session, append_event, finalize_session, 
    has_existing_report, list_sessions, get_patient
)
from .services.analysis import analyze_session

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _current_stage(case: dict[str, Any], session: dict[str, Any]) -> dict[str, Any] | None:
    stages = case.get("story", {}).get("stages", [])
    idx = int(session.get("current_stage_index", 0) or 0)
    if 0 <= idx < len(stages):
        return stages[idx]
    return None


@app.get("/api/health")
def health():
    return {"status": "ok", "name": settings.app_name}


@app.post("/api/doctors/register")
def register_doctor(payload: DoctorRegisterRequest):
    doctor = create_doctor(
        payload.name, 
        payload.email, 
        payload.clinic_name, 
        payload.password,
        payload.job_title,
        payload.experience_years,
        payload.phone,
        payload.surname,
        payload.degree,
        payload.specialization
    )
    return {"doctor": doctor}


@app.put("/api/doctors/{doctor_id}")
def api_update_doctor(doctor_id: str, payload: dict[str, Any]):
    doctor = update_doctor(doctor_id, payload)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"doctor": doctor}


@app.post("/api/doctors/login")
def login_doctor(payload: DoctorLoginRequest):
    doctor = doctor_login(payload.email, payload.password)
    if not doctor:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"doctor": doctor}


@app.get("/api/doctors")
def doctors():
    return {"doctors": list_doctors()}


@app.get("/api/doctors/{doctor_id}")
def doctor_detail(doctor_id: str):
    doctor = get_doctor(doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"doctor": doctor}


@app.get("/api/patients")
def api_list_patients(doctor_id: str | None = Query(default=None)):
    from .services.session_service import list_patients
    return {"patients": list_patients(doctor_id)}


@app.post("/api/patients")
def api_create_patient(payload: dict[str, Any]):
    from .services.session_service import create_patient
    doctor_id = payload.get("doctor_id")
    if not doctor_id:
        raise HTTPException(status_code=400, detail="doctor_id is required")
    try:
        patient = create_patient(doctor_id, payload)
        return {"patient": patient}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/patients/{patient_id}")
def api_get_patient(patient_id: str):
    from .services.session_service import get_patient
    patient = get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"patient": patient}


@app.delete("/api/patients/{patient_id}")
def api_delete_patient(patient_id: str, payload: dict[str, Any]):
    from .services.session_service import delete_patient
    email = payload.get("email")
    password = payload.get("password")
    if not email or not password:
        raise HTTPException(status_code=400, detail="Clinician email and password required for deletion")
    try:
        if delete_patient(patient_id, email, password):
            return {"ok": True}
        else:
            raise HTTPException(status_code=404, detail="Patient not found")
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))


@app.get("/api/cases")
def api_list_cases(doctor_id: str | None = Query(default=None)):
    return {"cases": list_cases(doctor_id)}


@app.post("/api/cases")
def api_create_case(payload: DoctorCaseCreate):
    print(f"DEBUG: Creating case with payload: {payload.model_dump()}")
    doctor = get_doctor(payload.doctor_id)
    if not doctor:
        print(f"DEBUG: Doctor {payload.doctor_id} not found")
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Collect patient psychological data for condition-specific story generation
    patient = get_patient(payload.patient_id)
    
    issue_text = payload.issue_text
    signs = payload.signs
    prompt = payload.prompt

    if patient:
        # Map patient fields into story generation inputs as requested
        # primary_concern -> issue_text
        if patient.get("primary_concern"):
            issue_text = f"{issue_text} {patient['primary_concern']}".strip()
        
        # symptoms -> signs
        if patient.get("symptoms"):
            patient_symptoms = [s.strip() for s in patient["symptoms"].split(",") if s.strip()]
            signs = list(set(signs + patient_symptoms))
        
        # preliminary_diagnosis -> prompt influence
        if patient.get("preliminary_diagnosis"):
            prompt = f"{prompt} Focus on: {patient['preliminary_diagnosis']}".strip()
            
        # behavioral_notes -> narrative influence
        if patient.get("behavioral_notes"):
            issue_text = f"{issue_text} | Notes: {patient['behavioral_notes']}".strip()
            
        # known_conditions -> psychological overlays
        if patient.get("known_conditions"):
            condition_signs = [s.strip() for s in patient["known_conditions"].split(",") if s.strip()]
            signs = list(set(signs + condition_signs))

    try:
        story = generate_story(issue_text, signs, payload.patient_mode, payload.tone, prompt, payload.patient_id)
        case = create_case(payload.doctor_id, payload.patient_id, payload.patient_mode, payload.tone, payload.signs, payload.issue_text, payload.prompt, story.model_dump())
        print(f"DEBUG: Case created successfully: {case['case_id']}")
        return {"case_id": case["case_id"], "story": case["story"], "case": case}
    except Exception as e:
        print(f"DEBUG: Story generation or case creation failed: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/cases/{case_id}")
def api_get_case(case_id: str):
    from .services.session_service import get_case, list_sessions, get_patient
    case = get_case(case_id)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    # Add patient_label for frontend compatibility
    patient = get_patient(case["patient_id"])
    patient_label = patient["full_name"] if patient else "Unknown Patient"
    
    return {
        **case, 
        "patient_label": patient_label,
        "sessions": list_sessions(case_id)
    }


@app.post("/api/doctors/reset-password")
def api_reset_password(payload: dict[str, Any]):
    email = payload.get("email")
    new_password = payload.get("new_password")
    if not email or not new_password:
        raise HTTPException(status_code=400, detail="Email and new password required")
    
    from .services.session_service import load_db, save_db
    db = load_db()
    for doc in db["doctors"].values():
        if doc.get("email") == email:
            doc["password"] = new_password
            save_db(db)
            return {"ok": True}
    
    raise HTTPException(status_code=404, detail="Doctor with this email not found")


@app.delete("/api/cases/{case_id}")
def api_delete_case(case_id: str):
    if not delete_case(case_id):
        raise HTTPException(status_code=404, detail="Case not found")
    return {"ok": True}


@app.put("/api/cases/{case_id}")
def api_update_case(case_id: str, payload: DoctorCaseUpdate):
    case = get_case(case_id)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    updates: dict[str, Any] = {}
    if payload.approved is not None:
        updates["approved"] = payload.approved
    if payload.story is not None:
        updates["story"] = payload.story.model_dump()
    if payload.title is not None:
        # If title is updated, also update it inside the story if needed
        updates["patient_label"] = payload.title
    
    updated = update_case(case_id, updates)
    return updated


@app.get("/api/cases/{case_id}/sessions")
def api_case_sessions(case_id: str):
    return {"sessions": list_sessions(case_id)}


@app.post("/api/sessions")
def api_create_session(payload: SessionCreate):
    session = create_session(payload.case_id, payload.patient_name)
    if not session:
        raise HTTPException(status_code=400, detail="Case not found or not approved")
    return {
        "session_id": session["session_id"],
        "play_url": f"/play/{session['session_id']}",
        "session": session,
    }


@app.get("/api/sessions/{session_id}")
def api_get_session(session_id: str):
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    case = get_case(session["case_id"])
    return {
        "session": session,
        "case": case,
        "current_stage": _current_stage(case, session) if case else None,
    }


@app.delete("/api/sessions/{session_id}")
def api_delete_session(session_id: str):
    if not delete_session(session_id):
        raise HTTPException(status_code=404, detail="Session not found")
    return {"ok": True}


@app.post("/api/sessions/{session_id}/event")
def api_session_event(session_id: str, payload: dict[str, Any]):
    session = append_event(session_id, payload)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"ok": True}


from fastapi import FastAPI, HTTPException, Query, Body

# ... (rest of imports)

@app.post("/api/sessions/{session_id}/complete")
def api_complete_session(session_id: str, payload: dict[str, Any] = Body(...)):
    import traceback
    print(f"\n>>> [TRACE] SESSION FINALIZATION START: {session_id}")
    
    try:
        from .services.session_service import get_session, get_case, finalize_session, save_system_report, create_doctor_report
        from .services.analysis import analyze_session

        # STEP 1: FETCH SESSION SAFELY
        session = get_session(session_id)
        if not session:
            print(f">>> [TRACE] ERROR: Session {session_id} not found in DB")
            raise HTTPException(status_code=404, detail=f"Session {session_id} not found")

        # STEP 2: ALREADY COMPLETED CHECK
        if session.get("status") == "COMPLETED" or session.get("completed"):
            print(f">>> [TRACE] Session {session_id} already completed. Returning success.")
            return {"ok": True, "session_id": session_id, "completed": True}

        # STEP 3: EXTRACT DATA
        answers = payload.get("answers", [])
        telemetry = payload.get("telemetry", {})
        notes = payload.get("notes", "Session completed.")

        print(f">>> [TRACE] RECEIVED ANSWERS: {len(answers)}, TELEMETRY KEYS: {list(telemetry.keys())}")

        # STEP 4: FINALIZE SESSION (DB COMMIT)
        try:
            session = finalize_session(session_id, answers, telemetry, notes)
            if not session:
                raise Exception("finalize_session returned None")
            print(f">>> [TRACE] SESSION {session_id} PERSISTED AS COMPLETED")
        except Exception as e:
            print(f">>> [TRACE] CRITICAL DB ERROR: {str(e)}")
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=f"Database write failed: {str(e)}")

        # STEP 5: ANALYSIS
        analysis = {}
        case = None
        try:
            case = get_case(session.get("case_id", ""))
            analysis = analyze_session(case or {}, session, answers, telemetry)
            print(">>> [TRACE] ANALYSIS SUCCESS")
        except Exception as e:
            print(f">>> [TRACE] ANALYSIS ERROR (RECOVERABLE): {str(e)}")
            traceback.print_exc()
            analysis = {"behavioral_summary": "Analysis variance detected. Session finalized successfully."}

        # STEP 6: SAVE REPORTS (BEST EFFORT)
        try:
            report_data = {
                "case_id": session.get("case_id"),
                "patient_id": case.get("patient_id") if case else "unknown",
                **analysis
            }
            save_system_report(session_id, report_data)
            
            create_doctor_report(
                session_id, 
                session.get("case_id"), 
                case.get("patient_id") if case else "unknown",
                analysis.get("session_summary", analysis.get("behavioral_summary", "Session complete.")),
                ""
            )
            print(">>> [TRACE] REPORTS SAVED")
        except Exception as e:
            print(f">>> [TRACE] REPORT SAVE ERROR (NON-CRITICAL): {str(e)}")

        return {
            "ok": True,
            "session_id": session_id,
            "completed": True
        }

    except Exception as e:
        print(f">>> [TRACE] TOP-LEVEL CRASH: {str(e)}")
        traceback.print_exc()
        if isinstance(e, HTTPException): raise e
        raise HTTPException(status_code=500, detail=f"Finalization failed: {str(e)}")


@app.get("/api/reports/system/{session_id}/export")
def export_system_report(session_id: str, format: str = Query(default="json")):
    from .services.session_service import get_system_report, get_session, get_case, get_patient
    report = get_system_report(session_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    session = get_session(session_id)
    case = get_case(session["case_id"]) if session else None
    patient = get_patient(report["patient_id"]) if report.get("patient_id") else None

    data = {
        "patient": patient,
        "case": case,
        "session": session,
        "report": report
    }

    if format == "csv":
        import csv
        import io
        from fastapi.responses import StreamingResponse
        
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Field", "Value"])
        writer.writerow(["Report ID", report["report_id"]])
        writer.writerow(["Generated At", report["generated_at"]])
        writer.writerow(["Behavioral Summary", report["behavioral_summary"]])
        writer.writerow(["Emotional Patterns", report.get("emotional_pattern_analysis", "")])
        writer.writerow(["Cognitive Notes", report.get("cognitive_notes", "")])
        writer.writerow(["Narrative Interpretation", report.get("narrative_interpretation", "")])
        writer.writerow(["AI Confidence", report["ai_confidence"]])
        writer.writerow(["Clinical Disclaimer", report["clinical_disclaimer"]])
        
        for k, v in report.get("interaction_metrics", {}).items():
            writer.writerow([f"Metric: {k}", v])

        for k, v in report.get("confidence_scores", {}).items():
            writer.writerow([f"Confidence: {k}", v])
            
        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode("utf-8")),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=ai_report_{session_id}.csv"}
        )
    
    # Default JSON
    return data


@app.get("/api/reports/doctor/{session_id}/export")
def export_doctor_report(session_id: str, format: str = Query(default="json")):
    from .services.session_service import get_doctor_report, get_session, get_case, get_patient
    report = get_doctor_report(session_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    session = get_session(session_id)
    case = get_case(session["case_id"]) if session else None
    patient = get_patient(report["patient_id"]) if report.get("patient_id") else None

    data = {
        "patient": patient,
        "case": case,
        "session": session,
        "report": report
    }

    if format == "csv":
        import csv
        import io
        from fastapi.responses import StreamingResponse
        
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Field", "Value"])
        writer.writerow(["Report ID", report["report_id"]])
        writer.writerow(["Created At", report["created_at"]])
        writer.writerow(["Updated At", report["updated_at"]])
        writer.writerow(["Content", report["content"]])
        writer.writerow(["Doctor Thoughts", report["doctor_thoughts"]])
        writer.writerow(["Versions Count", len(report.get("versions", []))])
            
        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode("utf-8")),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=doctor_report_{session_id}.csv"}
        )
    
    return data


@app.get("/api/reports/system/{session_id}")
def api_get_system_report(session_id: str):
    from .services.session_service import get_system_report
    report = get_system_report(session_id)
    if not report:
        raise HTTPException(status_code=404, detail="System report not found")
    return report


@app.get("/api/reports/doctor/{session_id}")
def api_get_doctor_report(session_id: str):
    from .services.session_service import get_doctor_report
    report = get_doctor_report(session_id)
    if not report:
        raise HTTPException(status_code=404, detail="Doctor report not found")
    return report


@app.put("/api/reports/doctor/{session_id}")
def api_update_doctor_report(session_id: str, payload: dict[str, Any]):
    from .services.session_service import update_doctor_report
    content = payload.get("content", "")
    thoughts = payload.get("doctor_thoughts", "")
    report = update_doctor_report(session_id, content, thoughts)
    if not report:
        raise HTTPException(status_code=404, detail="Doctor report not found")
    return report


@app.delete("/api/reports/doctor/{session_id}")
def api_delete_doctor_report(session_id: str):
    from .services.session_service import delete_doctor_report
    if not delete_doctor_report(session_id):
        raise HTTPException(status_code=404, detail="Doctor report not found")
    return {"ok": True}
