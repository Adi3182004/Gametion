from __future__ import annotations
from typing import Any
from ..store import load_db, save_db, new_id, now_iso


def create_doctor(
    name: str, 
    email: str, 
    clinic_name: str = "", 
    password: str = "", 
    job_title: str = "", 
    experience_years: int = 0, 
    phone: str = "",
    surname: str = "",
    degree: str = "",
    specialization: str = ""
) -> dict[str, Any]:
    db = load_db()
    doctor_id = new_id("doctor")
    doctor = {
        "doctor_id": doctor_id,
        "name": name,
        "surname": surname,
        "email": email,
        "clinic_name": clinic_name,
        "password": password,
        "job_title": job_title,
        "degree": degree,
        "specialization": specialization,
        "experience_years": experience_years,
        "phone": phone,
        "created_at": now_iso(),
    }
    db["doctors"][doctor_id] = doctor
    save_db(db)
    return doctor


def update_doctor(doctor_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
    db = load_db()
    doctor = db["doctors"].get(doctor_id)
    if not doctor:
        return None
    doctor.update(updates)
    doctor["updated_at"] = now_iso()
    db["doctors"][doctor_id] = doctor
    save_db(db)
    return doctor


def doctor_login(email: str, password: str) -> dict[str, Any] | None:
    db = load_db()
    for doc in db["doctors"].values():
        if doc.get("email") == email and doc.get("password") == password:
            return doc
    return None


def get_doctor(doctor_id: str) -> dict[str, Any] | None:
    db = load_db()
    return db["doctors"].get(doctor_id)


def list_doctors() -> list[dict[str, Any]]:
    db = load_db()
    return list(db["doctors"].values())[::-1]


def create_patient(doctor_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    db = load_db()
    full_name = payload.get("full_name")
    dob = payload.get("dob")
    
    # Duplicate check: same full name and DOB
    for p in db.get("patients", {}).values():
        if p.get("full_name") == full_name and p.get("dob") == dob:
            raise Exception(f"Patient '{full_name}' with DOB {dob} already exists.")
    
    patient_id = payload.get("patient_id") or new_id("pat")
    patient = {
        **payload,
        "patient_id": patient_id,
        "doctor_id": doctor_id,
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    db.setdefault("patients", {})[patient_id] = patient
    save_db(db)
    return patient


def delete_patient(patient_id: str, doctor_email: str, password: str) -> bool:
    db = load_db()
    
    # Authenticate doctor
    auth_doc = None
    for doc in db["doctors"].values():
        if doc.get("email") == doctor_email and doc.get("password") == password:
            auth_doc = doc
            break
    
    if not auth_doc:
        raise Exception("Invalid clinician credentials. Deletion aborted.")
        
    if patient_id in db.get("patients", {}):
        del db["patients"][patient_id]
        
        # Also cleanup associated cases, sessions and reports
        cases_to_del = [cid for cid, c in db["cases"].items() if c.get("patient_id") == patient_id]
        for cid in cases_to_del:
            delete_case(cid)
            
        save_db(db)
        return True
    return False


def list_patients(doctor_id: str | None = None) -> list[dict[str, Any]]:
    db = load_db()
    patients = list(db.get("patients", {}).values())[::-1]
    if doctor_id:
        patients = [p for p in patients if p.get("doctor_id") == doctor_id]
    return patients


def get_patient(patient_id: str) -> dict[str, Any] | None:
    db = load_db()
    return db.get("patients", {}).get(patient_id)


def create_case(doctor_id: str, patient_id: str, patient_mode: str, tone: str, signs: list[str], issue_text: str, prompt: str, story: dict[str, Any]) -> dict[str, Any]:
    db = load_db()
    case_id = new_id("case")
    case = {
        "case_id": case_id,
        "doctor_id": doctor_id,
        "patient_id": patient_id,
        "patient_mode": patient_mode,
        "tone": tone,
        "signs": signs,
        "issue_text": issue_text,
        "prompt": prompt,
        "story": story,
        "approved": False,
        "session_created": False,
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    db["cases"][case_id] = case
    save_db(db)
    return case


def list_cases(doctor_id: str | None = None) -> list[dict[str, Any]]:
    db = load_db()
    cases = list(db["cases"].values())[::-1]
    if doctor_id:
        cases = [item for item in cases if item.get("doctor_id") == doctor_id]
    return cases


def get_case(case_id: str) -> dict[str, Any] | None:
    db = load_db()
    return db["cases"].get(case_id)


def update_case(case_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
    db = load_db()
    case = db["cases"].get(case_id)
    if not case:
        return None
    case.update(updates)
    case["updated_at"] = now_iso()
    db["cases"][case_id] = case
    save_db(db)
    return case


def create_session(case_id: str, patient_name: str) -> dict[str, Any] | None:
    db = load_db()
    case = db["cases"].get(case_id)
    if not case:
        return None
    
    # Check for existing ACTIVE session for this case
    for s in db["sessions"].values():
        if s.get("case_id") == case_id and s.get("status") == "ACTIVE":
            print(f">>> [TRACE] Reusing existing ACTIVE session: {s['session_id']}")
            return s

    story = case.get("story", {})
    session_id = new_id("session")
    session = {
        "session_id": session_id,
        "case_id": case_id,
        "patient_name": patient_name,
        "current_stage_index": 0,
        "answers": [],
        "events": [],
        "telemetry": {},
        "status": "ACTIVE",
        "completed": False,
        "created_at": now_iso(),
        "updated_at": now_iso(),
        "completed_at": None,
        "story_title": story.get("title", ""),
    }
    db["sessions"][session_id] = session
    case["session_created"] = True
    save_db(db)
    return session


def get_session(session_id: str) -> dict[str, Any] | None:
    db = load_db()
    return db["sessions"].get(session_id)


def list_sessions(case_id: str | None = None) -> list[dict[str, Any]]:
    db = load_db()
    # Safe retrieval of sessions
    sessions_dict = db.get("sessions", {})
    all_sessions = [dict(v) for v in sessions_dict.values()]
    
    # Attach report status internally
    system_reports = db.get("system_reports", {})
    doctor_reports = db.get("doctor_reports", {})
    
    for s in all_sessions:
        sid = s.get("session_id")
        if not sid: continue
        
        s["has_reports"] = (sid in system_reports) or (sid in doctor_reports)
        # Standardize completion flag for UI
        is_completed = s.get("status") == "COMPLETED" or s.get("completed")
        s["completed"] = bool(is_completed)

    if case_id:
        case_sessions = [s for s in all_sessions if s.get("case_id") == case_id]
        # Sort by created_at desc (latest first)
        case_sessions.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        
        # Deduplication Logic:
        # 1. Keep ALL completed sessions.
        # 2. For non-completed (ACTIVE) sessions, keep ONLY the latest one per case.
        filtered = []
        unique_ids = set()
        has_active_for_case = False
        
        for s in case_sessions:
            sid = s.get("session_id")
            if not sid or sid in unique_ids:
                continue
            unique_ids.add(sid)
            
            if s.get("completed"):
                filtered.append(s)
            else:
                # If it's ACTIVE, only keep the first (latest) one we encounter
                if not has_active_for_case:
                    filtered.append(s)
                    has_active_for_case = True
                else:
                    print(f">>> [DEDUPLICATE] Ignoring orphaned active session: {sid}")
        
        return filtered

    # General list
    all_sessions.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return all_sessions


def delete_session(session_id: str) -> bool:
    db = load_db()
    if session_id in db["sessions"]:
        del db["sessions"][session_id]
        if session_id in db.get("system_reports", {}):
            del db["system_reports"][session_id]
        if session_id in db.get("doctor_reports", {}):
            del db["doctor_reports"][session_id]
        save_db(db)
        return True
    return False


def save_session(session: dict[str, Any]) -> None:
    db = load_db()
    session["updated_at"] = now_iso()
    db["sessions"][session["session_id"]] = session
    save_db(db)


def append_event(session_id: str, event: dict[str, Any]) -> dict[str, Any] | None:
    db = load_db()
    session = db["sessions"].get(session_id)
    if not session:
        return None
    session.setdefault("events", []).append(event)
    session["updated_at"] = now_iso()
    db["sessions"][session_id] = session
    save_db(db)
    return session


def finalize_session(session_id: str, answers: list[dict[str, Any]], telemetry: dict[str, Any], notes: str) -> dict[str, Any] | None:
    db = load_db()
    session = db["sessions"].get(session_id)
    if not session:
        return None
    session["answers"] = answers
    session["telemetry"] = telemetry
    session["status"] = "COMPLETED"
    session["completed"] = True
    session["completed_at"] = now_iso()
    session["notes"] = notes
    session["updated_at"] = now_iso()
    db["sessions"][session_id] = session
    save_db(db)
    return session


def has_existing_report(case_id: str, patient_name: str) -> bool:
    db = load_db()
    for session in db["sessions"].values():
        if session.get("case_id") == case_id and session.get("patient_name") == patient_name:
            if session.get("session_id") in db.get("system_reports", {}):
                return True
    return False


def save_system_report(session_id: str, report_data: dict[str, Any]) -> dict[str, Any]:
    db = load_db()
    report_id = new_id("sysrep")
    report = {
        "report_id": report_id,
        "session_id": session_id,
        **report_data,
        "generated_at": now_iso(),
    }
    db.setdefault("system_reports", {})[session_id] = report
    save_db(db)
    return report


def get_system_report(session_id: str) -> dict[str, Any] | None:
    db = load_db()
    return db.get("system_reports", {}).get(session_id)


def create_doctor_report(session_id: str, case_id: str, patient_id: str, content: str, doctor_thoughts: str) -> dict[str, Any]:
    db = load_db()
    report_id = new_id("docrep")
    report = {
        "report_id": report_id,
        "session_id": session_id,
        "case_id": case_id,
        "patient_id": patient_id,
        "content": content,
        "doctor_thoughts": doctor_thoughts,
        "versions": [],
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    db.setdefault("doctor_reports", {})[session_id] = report
    save_db(db)
    return report


def update_doctor_report(session_id: str, content: str, doctor_thoughts: str) -> dict[str, Any] | None:
    db = load_db()
    report = db.get("doctor_reports", {}).get(session_id)
    if not report:
        return None
    
    # Add to version history
    version_entry = {
        "version": len(report.get("versions", [])) + 1,
        "content": report["content"],
        "doctor_thoughts": report["doctor_thoughts"],
        "updated_at": report["updated_at"]
    }
    report.setdefault("versions", []).append(version_entry)
    
    report["content"] = content
    report["doctor_thoughts"] = doctor_thoughts
    report["updated_at"] = now_iso()
    
    db["doctor_reports"][session_id] = report
    save_db(db)
    return report


def get_doctor_report(session_id: str) -> dict[str, Any] | None:
    db = load_db()
    return db.get("doctor_reports", {}).get(session_id)


def delete_doctor_report(session_id: str) -> bool:
    db = load_db()
    if session_id in db.get("doctor_reports", {}):
        del db["doctor_reports"][session_id]
        save_db(db)
        return True
    return False


def delete_case(case_id: str) -> bool:
    db = load_db()
    if case_id in db["cases"]:
        del db["cases"][case_id]
        # Cleanup associated sessions and reports
        sessions_to_del = [sid for sid, s in db["sessions"].items() if s.get("case_id") == case_id]
        for sid in sessions_to_del:
            if sid in db["sessions"]:
                del db["sessions"][sid]
            if sid in db.get("system_reports", {}):
                del db["system_reports"][sid]
            if sid in db.get("doctor_reports", {}):
                del db["doctor_reports"][sid]
            # Old reports table cleanup just in case
            if sid in db.get("reports", {}):
                del db["reports"][sid]
        save_db(db)
        return True
    return False
