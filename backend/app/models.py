from pydantic import BaseModel, Field
from typing import Any, Optional, Literal

PatientMode = Literal["standard", "cognitive_assistance", "motor_assistance", "bedridden"]

class DoctorRegisterRequest(BaseModel):
    name: str
    surname: str = ""
    email: str
    clinic_name: str = ""
    password: str = ""
    job_title: str = ""
    degree: str = ""
    specialization: str = ""
    experience_years: int = 0
    phone: str = ""

class DoctorLoginRequest(BaseModel):
    email: str
    password: str

class DoctorProfile(BaseModel):
    doctor_id: str
    name: str
    surname: str = ""
    email: str
    clinic_name: str = ""
    job_title: str = ""
    degree: str = ""
    specialization: str = ""
    experience_years: int = 0
    phone: str = ""
    created_at: str

class DoctorUpdateRequest(BaseModel):
    name: Optional[str] = None
    surname: Optional[str] = None
    clinic_name: Optional[str] = None
    job_title: Optional[str] = None
    degree: Optional[str] = None
    specialization: Optional[str] = None
    experience_years: Optional[int] = None
    phone: Optional[str] = None

class GameChoice(BaseModel):
    id: str
    text: str
    next_stage: Optional[str] = None
    tags: list[str] = Field(default_factory=list)
    score: dict[str, int] = Field(default_factory=dict)

class GameObject(BaseModel):
    id: str
    type: str
    x: int
    y: int
    label: str
    description: str
    interact_text: str
    effect_tags: list[str] = Field(default_factory=list)

class GameCheckpoint(BaseModel):
    stage_id: str
    title: str
    narrative: str
    prompt: str
    clue: str
    gate_x: int
    zone_width: int = 220
    free_text_hint: str = ""
    options: list[GameChoice]

class GameLevel(BaseModel):
    id: str
    title: str
    background: str
    mood: str
    checkpoint: GameCheckpoint
    platforms: list[dict[str, Any]] = Field(default_factory=list)
    obstacles: list[dict[str, Any]] = Field(default_factory=list)
    objects: list[GameObject] = Field(default_factory=list)

class GameStory(BaseModel):
    title: str
    summary: str
    disclaimer: str
    target_signals: list[str]
    stages: list[GameLevel]
    doctor_notes: str = ""

class PatientCreate(BaseModel):
    full_name: str
    patient_id: str  # auto-generated unique on client or server
    dob: str
    age: int
    gender: str
    phone: str
    email: str
    emergency_contact: str
    # Medical
    primary_concern: str
    symptoms: str
    preliminary_diagnosis: str
    behavioral_notes: str
    current_medications: str
    known_conditions: str
    cognitive_assistance: bool = False
    motor_assistance: bool = False
    communication_difficulty: bool = False
    # Session Defaults
    preferred_tone: str = "mystery thriller"
    session_duration: str = "medium"
    ai_sensitivity: int = 75
    trigger_restrictions: str = ""

class PatientProfile(PatientCreate):
    doctor_id: str
    created_at: str
    updated_at: str

class DoctorCaseCreate(BaseModel):
    doctor_id: str
    patient_id: str  # Linked to a specific patient
    patient_mode: PatientMode = "standard"
    tone: str = "mystery thriller"
    signs: list[str] = Field(default_factory=list)
    issue_text: str = ""
    prompt: str = ""

class SystemReport(BaseModel):
    report_id: str
    session_id: str
    case_id: str
    patient_id: str
    behavioral_summary: str
    emotional_pattern_analysis: str = ""
    cognitive_notes: str = ""
    narrative_interpretation: str = ""
    clinical_attention_areas: list[str] = Field(default_factory=list)
    confidence_scores: dict[str, float] = Field(default_factory=dict)
    interaction_metrics: dict[str, Any]
    ai_confidence: float
    clinical_disclaimer: str
    generated_at: str

class DoctorReportVersion(BaseModel):
    version: int
    content: str
    doctor_thoughts: str
    updated_at: str

class DoctorReport(BaseModel):
    report_id: str
    session_id: str
    case_id: str
    patient_id: str
    content: str
    doctor_thoughts: str
    versions: list[DoctorReportVersion] = Field(default_factory=list)
    created_at: str
    updated_at: str

class ReportExportRequest(BaseModel):
    format: Literal["pdf", "json", "csv"]
    type: Literal["system", "doctor"]

class DoctorCaseUpdate(BaseModel):
    title: Optional[str] = None
    story: Optional[GameStory] = None
    approved: Optional[bool] = None

class SessionCreate(BaseModel):
    case_id: str
    patient_name: str = "Anonymous"

class ChoiceSubmission(BaseModel):
    stage_id: str
    choice_id: str
    choice_text: str
    response_ms: int = 0
    free_text: str = ""
    answer_source: str = "choice"
    tags: list[str] = Field(default_factory=list)
    score: Any = 0
    previous_choice: Optional[dict[str, Any]] = None

class TelemetryPayload(BaseModel):
    total_distance: float = 0
    backward_distance: float = 0
    jumps: int = 0
    falls: int = 0
    collisions: int = 0
    idle_ms: int = 0
    collect_count: int = 0
    interactions: Any = 0
    total_play_ms: int = 0
    # New Psychological Metrics
    hesitation_score: float = 0.0
    curiosity_score: float = 0.0
    empathy_score: float = 0.0
    aggression_score: float = 0.0
    avoidance_score: float = 0.0
    stability_score: float = 0.0
    stage_times: list[dict[str, Any]] = Field(default_factory=list)
    key_events: list[dict[str, Any]] = Field(default_factory=list)

class SessionFinish(BaseModel):
    telemetry: TelemetryPayload
    answers: list[ChoiceSubmission]
    notes: str = ""

class Report(BaseModel):
    session_id: str
    case_id: str
    patient_name: str
    overall_label: str
    confidence: float
    indicators: list[str]
    path_summary: str
    stage_impressions: list[dict[str, Any]]
    recommendation: str
    professional_analysis: str = ""
    doctor_thoughts: str = ""
    history: list[dict[str, Any]] = Field(default_factory=list)
    generated_at: str
