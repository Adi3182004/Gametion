import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { api } from "./api";
import "./styles.css";

// Global sync channel for cross-tab communication
const syncChannel = new BroadcastChannel("gametion_sync");

/* ─────────────────────── LOCAL DOCTOR HOOK ─────────────────────── */
function useLocalDoctor() {
  const [doctor, setDoctor] = useState(() => {
    try {
      const raw = localStorage.getItem("gametion_doctor");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const saveDoctor = (next) => {
    setDoctor(next);
    localStorage.setItem("gametion_doctor", JSON.stringify(next));
  };
  const clearDoctor = () => {
    setDoctor(null);
    localStorage.removeItem("gametion_doctor");
  };
  return { doctor, saveDoctor, clearDoctor };
}

/* ─────────────────────── DEFAULTS ─────────────────────── */
const defaultDoctor = {
  name: "",
  surname: "",
  email: "",
  clinic_name: "",
  password: "",
  degree: "",
  specialization: "",
};
const defaultCase = {
  patient_label: "Patient A",
  patient_mode: "standard",
  tone: "mystery thriller",
  signs: "depression, anxiety",
  issue_text: "Standard behavioral assessment for clinical baseline.",
  prompt: "Maintain high immersion and subtle clues.",
};

/* ─────────────────────── SETTINGS VIEW ─────────────────────── */
function SettingsView({ doctor }) {
  const [activeSubTab, setActiveSubTab] = useState("appearance");
  const [settings, setSettings] = useState({
    appearance: {
      theme: "midnight",
      uiScale: 100,
      fontSize: 14,
      motion: "standard",
      contrast: "normal",
      dialogueSpeed: 30,
    },
    accessibility: {
      controlMode: "keyboard",
      cognitive: "standard",
      motor: "standard",
      subtitles: true,
    },
    ai: {
      sensitivity: 75,
      weighting: "balanced",
      narrative: "dynamic",
      confidence: 70,
    },
    safety: {
      warnings: true,
      emergencyExit: true,
      stressDetection: true,
      timeout: true,
    },
    reports: { format: "clinical", export: "pdf", depth: "moderate" },
    session: {
      length: "medium",
      difficulty: "balanced",
      tone: "mystery",
      complexity: "medium",
    },
    notifications: { session: true, risk: true, hesitation: true },
    security: {
      encryption: true,
      anonymize: true,
      research: false,
      retention: "never",
    },
    preferences: { defaultTone: "mystery", layout: "grid" },
    system: { gpu: true, fps: "60", assetPreloading: true },
    experimental: {
      npcEmotion: false,
      narrativeMutation: false,
      liveObservation: false,
    },
  });

  const categories = [
    { id: "appearance", label: "Appearance", icon: "Palette" },
    { id: "accessibility", label: "Accessibility", icon: "Access" },
    { id: "ai", label: "AI & Analysis", icon: "Brain" },
    { id: "safety", label: "Patient Safety", icon: "Shield" },
    { id: "reports", label: "Reports", icon: "Chart" },
    { id: "session", label: "Session Controls", icon: "Game" },
    { id: "notifications", label: "Notifications", icon: "Bell" },
    { id: "security", label: "Privacy & Security", icon: "Lock" },
    { id: "preferences", label: "Preferences", icon: "Star" },
    { id: "system", label: "System", icon: "PC" },
    { id: "experimental", label: "Experimental", icon: "Lab" },
  ];

  const renderToggle = (cat, key, label, info) => (
    <div className="g-setting-row" key={key}>
      <div className="g-setting-info">
        <span>{label}</span>
        <p>{info}</p>
      </div>
      <label className="g-switch">
        <input
          type="checkbox"
          checked={settings[cat][key]}
          onChange={(e) =>
            setSettings({
              ...settings,
              [cat]: { ...settings[cat], [key]: e.target.checked },
            })
          }
        />
        <span className="g-slider"></span>
      </label>
    </div>
  );

  return (
    <div className="g-settings-layout">
      <div className="g-settings-nav">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`g-nav-item ${activeSubTab === cat.id ? "active" : ""}`}
            onClick={() => setActiveSubTab(cat.id)}
            style={{ fontSize: "11px", letterSpacing: "1px" }}
          >
            {cat.label.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="g-settings-content">
        <div className="g-settings-card">
          <div className="g-settings-header">
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "22px" }}>
              {categories.find((c) => c.id === activeSubTab)?.label}
            </h3>
          </div>

          {activeSubTab === "appearance" && (
            <div className="g-settings-grid">
              <div className="g-setting-item">
                <label>Theme Mode</label>
                <div className="g-toggle-group">
                  {["Dark", "Light", "Midnight", "Clinical"].map((t) => (
                    <button
                      key={t}
                      className={`g-toggle-btn ${settings.appearance.theme === t.toLowerCase() ? "active" : ""}`}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          appearance: {
                            ...settings.appearance,
                            theme: t.toLowerCase(),
                          },
                        })
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="g-setting-item">
                <label>UI Scale: {settings.appearance.uiScale}%</label>
                <input
                  type="range"
                  min="80"
                  max="150"
                  value={settings.appearance.uiScale}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      appearance: {
                        ...settings.appearance,
                        uiScale: e.target.value,
                      },
                    })
                  }
                />
              </div>
              {renderToggle(
                "appearance",
                "motionReduction",
                "Motion Reduction",
                "Simplify animations for sensitive patients",
              )}
            </div>
          )}

          {activeSubTab === "accessibility" && (
            <div className="g-settings-grid">
              <div className="g-setting-item">
                <label>Control Mode</label>
                <div className="g-toggle-group">
                  {["Keyboard", "Touch", "Hybrid"].map((m) => (
                    <button
                      key={m}
                      className={`g-toggle-btn ${settings.accessibility.controlMode === m.toLowerCase() ? "active" : ""}`}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          accessibility: {
                            ...settings.accessibility,
                            controlMode: m.toLowerCase(),
                          },
                        })
                      }
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              {renderToggle(
                "accessibility",
                "cognitive",
                "Cognitive Assistance",
                "Simplified language and slower pacing",
              )}
              {renderToggle(
                "accessibility",
                "motor",
                "Motor Assistance",
                "Reduced precision jumping and auto-interaction",
              )}
            </div>
          )}

          {activeSubTab === "ai" && (
            <div className="g-settings-grid">
              <div className="g-setting-item">
                <label>AI Sensitivity: {settings.ai.sensitivity}%</label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={settings.ai.sensitivity}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai: { ...settings.ai, sensitivity: e.target.value },
                    })
                  }
                />
                <p
                  style={{
                    fontSize: "10px",
                    color: "var(--text-muted)",
                    marginTop: "5px",
                  }}
                >
                  Controls how aggressively AI flags behavioral patterns.
                </p>
              </div>
              <div className="g-setting-item">
                <label>Behavioral Weighting</label>
                <select
                  value={settings.ai.weighting}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai: { ...settings.ai, weighting: e.target.value },
                    })
                  }
                  style={{ width: "100%" }}
                >
                  <option value="balanced">Balanced Assessment</option>
                  <option value="timing">Prioritize Hesitation Timing</option>
                  <option value="choices">Prioritize Emotional Choices</option>
                </select>
              </div>
              {renderToggle(
                "ai",
                "emotionalDrift",
                "Emotional Drift Detection",
                "Enable long-session emotional change analysis",
              )}
            </div>
          )}

          {activeSubTab === "safety" && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {renderToggle(
                "safety",
                "warnings",
                "Trigger Warnings",
                "Enable/disable sensitive content alerts",
              )}
              {renderToggle(
                "safety",
                "emergencyExit",
                "Emergency Exit Mode",
                "Instant session pause and blur on doctor command",
              )}
              {renderToggle(
                "safety",
                "stressDetection",
                "Automatic Stress Detection",
                "Notify doctor if player shows repetitive avoidant behavior",
              )}
              {renderToggle(
                "safety",
                "timeout",
                "Session Timeout Protection",
                "Automated break reminders",
              )}
            </div>
          )}

          {activeSubTab === "reports" && (
            <div className="g-settings-grid">
              <div className="g-setting-item">
                <label>Report Format</label>
                <div className="g-toggle-group">
                  {["Summary", "Detailed", "Clinical"].map((f) => (
                    <button
                      key={f}
                      className={`g-toggle-btn ${settings.reports.format === f.toLowerCase() ? "active" : ""}`}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          reports: {
                            ...settings.reports,
                            format: f.toLowerCase(),
                          },
                        })
                      }
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="g-setting-item">
                <label>Analysis Depth</label>
                <select
                  value={settings.reports.depth}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      reports: { ...settings.reports, depth: e.target.value },
                    })
                  }
                  style={{ width: "100%" }}
                >
                  <option value="short">Short (Key Markers)</option>
                  <option value="moderate">Moderate (Balanced)</option>
                  <option value="deep">Deep (Research Analysis)</option>
                </select>
              </div>
            </div>
          )}

          {activeSubTab === "session" && (
            <div className="g-settings-grid">
              <div className="g-setting-item">
                <label>Default Session Length</label>
                <div className="g-toggle-group">
                  {["Short", "Medium", "Extended"].map((l) => (
                    <button
                      key={l}
                      className={`g-toggle-btn ${settings.session.length === l.toLowerCase() ? "active" : ""}`}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          session: {
                            ...settings.session,
                            length: l.toLowerCase(),
                          },
                        })
                      }
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="g-setting-item">
                <label>Adaptive Difficulty</label>
                <select
                  value={settings.session.difficulty}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      session: {
                        ...settings.session,
                        difficulty: e.target.value,
                      },
                    })
                  }
                >
                  <option value="relaxed">Relaxed (Cognitive Focus)</option>
                  <option value="balanced">Balanced (Clinical Baseline)</option>
                  <option value="challenging">Challenging (Stress Test)</option>
                </select>
              </div>
              <div className="g-setting-item">
                <label>World Complexity</label>
                <select
                  value={settings.session.complexity}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      session: {
                        ...settings.session,
                        complexity: e.target.value,
                      },
                    })
                  }
                >
                  <option value="low">Minimal (Reduced Stimuli)</option>
                  <option value="medium">Standard (Dynamic)</option>
                  <option value="high">High (Maximum Detail)</option>
                </select>
              </div>
            </div>
          )}

          {activeSubTab === "notifications" && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {renderToggle(
                "notifications",
                "session",
                "Session Completion Alerts",
                "Notify when a patient finishes a neural scan",
              )}
              {renderToggle(
                "notifications",
                "risk",
                "High-Risk Behavior Flags",
                "Immediate alert for severe aggressive or avoidant patterns",
              )}
              {renderToggle(
                "notifications",
                "hesitation",
                "Cognitive Load Alerts",
                "Notify when long hesitation times are detected",
              )}
            </div>
          )}

          {activeSubTab === "security" && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {renderToggle(
                "security",
                "encryption",
                "End-to-End Encryption",
                "Force AES-256 for all stored behavioral data",
              )}
              {renderToggle(
                "security",
                "anonymize",
                "Anonymize Research Data",
                "Strip PII from telemetry for large-scale analysis",
              )}
              <div className="g-setting-item" style={{ marginTop: "10px" }}>
                <label>Data Retention Policy</label>
                <select
                  value={settings.security.retention}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      security: {
                        ...settings.security,
                        retention: e.target.value,
                      },
                    })
                  }
                >
                  <option value="30">Auto-delete after 30 days</option>
                  <option value="90">Auto-delete after 90 days</option>
                  <option value="never">Manual deletion only</option>
                </select>
              </div>
            </div>
          )}

          {activeSubTab === "preferences" && (
            <div className="g-settings-grid">
              <div className="g-setting-item">
                <label>Preferred Story Tone</label>
                <select
                  value={settings.preferences.defaultTone}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      preferences: {
                        ...settings.preferences,
                        defaultTone: e.target.value,
                      },
                    })
                  }
                >
                  <option value="mystery">Mystery Thriller</option>
                  <option value="dreamscape">Dreamscape Fantasy</option>
                  <option value="noir">Noir Cinematic</option>
                  <option value="fantasy">High Fantasy</option>
                  <option value="calm">Clinical Calm</option>
                </select>
              </div>
              <div className="g-setting-item">
                <label>Dashboard Layout</label>
                <div className="g-toggle-group">
                  {["Grid", "List", "Minimal"].map((l) => (
                    <button
                      key={l}
                      className={`g-toggle-btn ${settings.preferences.layout === l.toLowerCase() ? "active" : ""}`}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          preferences: {
                            ...settings.preferences,
                            layout: l.toLowerCase(),
                          },
                        })
                      }
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSubTab === "system" && (
            <div className="g-settings-grid">
              {renderToggle(
                "system",
                "gpu",
                "Hardware Acceleration",
                "Enable GPU for smooth 60FPS neural rendering",
              )}
              <div className="g-setting-item">
                <label>FPS Limiter</label>
                <select
                  value={settings.system.fps}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      system: { ...settings.system, fps: e.target.value },
                    })
                  }
                >
                  <option value="30">30 FPS (Battery Saver)</option>
                  <option value="60">60 FPS (Clinical Standard)</option>
                  <option value="120">120 FPS (High Fidelity)</option>
                </select>
              </div>
              {renderToggle(
                "system",
                "assetPreloading",
                "Asset Preloading",
                "Background load resources for zero delay",
              )}
            </div>
          )}

          {activeSubTab === "experimental" && (
            <div
              style={{
                border: "1px dashed var(--border-bright)",
                padding: "20px",
                borderRadius: "10px",
              }}
            >
              <p
                style={{
                  color: "var(--amber)",
                  fontSize: "12px",
                  fontWeight: 900,
                  marginBottom: "15px",
                }}
              >
                WARNING: EXPERIMENTAL PROTOCOLS
              </p>
              {renderToggle(
                "experimental",
                "liveObservation",
                "Therapist Observation Mode",
                "Watch sessions live and inject behavioral triggers",
              )}
              {renderToggle(
                "experimental",
                "npcEmotion",
                "AI Dynamic NPC Emotion",
                "NPCs react emotionally to player behavior",
              )}
              {renderToggle(
                "experimental",
                "narrativeMutation",
                "Adaptive Narrative Mutation",
                "AI rewrites story in real-time based on drift",
              )}
            </div>
          )}

          <div
            style={{
              padding: "20px",
              borderTop: "1px solid var(--border-dim)",
              marginTop: "20px",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button
              className="g-btn-primary"
              onClick={() =>
                alert("Settings synchronized across terminal nodes.")
              }
            >
              APPLY CHANGES
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────── PATIENT CREATE MODAL ─────────────────────── */
function PatientCreateModal({ isOpen, onClose, doctorId, onSuccess }) {
  const [formData, setFormData] = useState({
    first_name: "",
    middle_name: "",
    surname: "",
    dob: "",
    age: "",
    gender: "male",
    phone: "",
    email: "",
    emergency_contact: "",
    primary_concern: "",
    symptoms: "",
    preliminary_diagnosis: "",
    behavioral_notes: "",
    current_medications: "",
    known_conditions: "",
    cognitive_assistance: false,
    motor_assistance: false,
    communication_difficulty: false,
    preferred_tone: "mystery thriller",
    session_duration: "medium",
    ai_sensitivity: 75,
    trigger_restrictions: "",
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const calculateAge = (birthDate) => {
    if (!birthDate) return "";
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return age >= 0 ? age : "";
  };

  const handleDOBChange = (e) => {
    const dob = e.target.value;
    const age = calculateAge(dob);
    setFormData({ ...formData, dob, age });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const full_name =
      `${formData.first_name} ${formData.middle_name} ${formData.surname}`
        .replace(/\s+/g, " ")
        .trim();
    const patient_id = `pat_${Math.random().toString(36).substr(2, 9)}`;
    const newPat = { ...formData, full_name, patient_id, doctor_id: doctorId };
    try {
      await api.createPatient(newPat);
      if (onSuccess) onSuccess(newPat);
      onClose();
    } catch (err) {
      console.error("Patient Registration Failed:", err);
      alert("Patient Registration Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="g-modal-overlay" style={{ zIndex: 2000 }}>
      <div
        className="g-panel g-modal-content"
        style={{
          width: "90%",
          maxWidth: "800px",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <div className="g-section-header">
          <h2>Register New Patient</h2>
          <button className="g-btn-ghost" onClick={onClose}>
            X
          </button>
        </div>
        <form className="g-form" onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px",
            }}
          >
            <div className="g-section-col">
              <h4 className="g-eyebrow" style={{ marginBottom: "15px" }}>
                Basic Information
              </h4>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "10px",
                }}
              >
                <div className="g-field">
                  <label>First Name</label>
                  <input
                    required
                    value={formData.first_name}
                    onChange={(e) =>
                      setFormData({ ...formData, first_name: e.target.value })
                    }
                  />
                </div>
                <div className="g-field">
                  <label>Middle Name</label>
                  <input
                    value={formData.middle_name}
                    onChange={(e) =>
                      setFormData({ ...formData, middle_name: e.target.value })
                    }
                  />
                </div>
                <div className="g-field">
                  <label>Surname</label>
                  <input
                    required
                    value={formData.surname}
                    onChange={(e) =>
                      setFormData({ ...formData, surname: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="g-field">
                <label>Date of Birth</label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={handleDOBChange}
                />
              </div>
              <div className="g-field">
                <label>Age (Auto-calculated)</label>
                <input
                  type="number"
                  required
                  value={formData.age}
                  readOnly
                  style={{ opacity: 0.7, cursor: "not-allowed" }}
                />
              </div>
              <div className="g-field">
                <label>Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({ ...formData, gender: e.target.value })
                  }
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="g-field">
                <label>Phone Number</label>
                <input
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              </div>
              <div className="g-field">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div className="g-field">
                <label>Emergency Contact</label>
                <input
                  value={formData.emergency_contact}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergency_contact: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="g-section-col">
              <h4 className="g-eyebrow" style={{ marginBottom: "15px" }}>
                Medical Profile
              </h4>
              <div className="g-field">
                <label>Primary Concern</label>
                <textarea
                  rows={2}
                  required
                  value={formData.primary_concern}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      primary_concern: e.target.value,
                    })
                  }
                />
              </div>
              <div className="g-field">
                <label>Symptoms</label>
                <textarea
                  rows={2}
                  required
                  value={formData.symptoms}
                  onChange={(e) =>
                    setFormData({ ...formData, symptoms: e.target.value })
                  }
                />
              </div>
              <div className="g-field">
                <label>Preliminary Diagnosis</label>
                <input
                  value={formData.preliminary_diagnosis}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preliminary_diagnosis: e.target.value,
                    })
                  }
                />
              </div>
              <div className="g-field">
                <label>Behavioral Notes</label>
                <textarea
                  rows={2}
                  value={formData.behavioral_notes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      behavioral_notes: e.target.value,
                    })
                  }
                />
              </div>
              <div className="g-field">
                <label>Current Medications</label>
                <input
                  value={formData.current_medications}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      current_medications: e.target.value,
                    })
                  }
                />
              </div>
              <div className="g-field">
                <label>Known Conditions</label>
                <input
                  value={formData.known_conditions}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      known_conditions: e.target.value,
                    })
                  }
                />
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  marginTop: "10px",
                }}
              >
                <label className="g-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.cognitive_assistance}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        cognitive_assistance: e.target.checked,
                      })
                    }
                  />
                  Cognitive Assistance Required
                </label>
                <label className="g-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.motor_assistance}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        motor_assistance: e.target.checked,
                      })
                    }
                  />
                  Motor Assistance Required
                </label>
                <label className="g-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.communication_difficulty}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        communication_difficulty: e.target.checked,
                      })
                    }
                  />
                  Communication Difficulty
                </label>
              </div>
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr 1fr",
              gap: "15px",
            }}
          >
            <div className="g-field">
              <label>Default Tone</label>
              <select
                value={formData.preferred_tone}
                onChange={(e) =>
                  setFormData({ ...formData, preferred_tone: e.target.value })
                }
              >
                <option value="mystery thriller">Mystery Thriller</option>
                <option value="dreamscape">Dreamscape Fantasy</option>
                <option value="noir">Noir Cinematic</option>
                <option value="fantasy">High Fantasy</option>
                <option value="calm">Clinical Calm</option>
              </select>
            </div>
            <div className="g-field">
              <label>Duration</label>
              <select
                value={formData.session_duration}
                onChange={(e) =>
                  setFormData({ ...formData, session_duration: e.target.value })
                }
              >
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="extended">Extended</option>
              </select>
            </div>
            <div className="g-field">
              <label>AI Sensitivity</label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.ai_sensitivity}
                onChange={(e) =>
                  setFormData({ ...formData, ai_sensitivity: e.target.value })
                }
              />
            </div>
            <div className="g-field">
              <label>Trigger Restrictions</label>
              <input
                placeholder="e.g. flashing lights"
                value={formData.trigger_restrictions}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    trigger_restrictions: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <div style={{ marginTop: "30px", display: "flex", gap: "15px" }}>
            <button
              type="button"
              className="g-btn-ghost g-btn-full"
              onClick={onClose}
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="g-btn-primary g-btn-full"
              disabled={loading}
            >
              {loading ? "INITIALIZING..." : "REGISTER PATIENT"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────── DASHBOARD ─────────────────────── */
function Dashboard() {
  const { doctor, saveDoctor, clearDoctor } = useLocalDoctor();
  const [doctorForm, setDoctorForm] = useState(defaultDoctor);
  const [caseForm, setCaseForm] = useState(defaultCase);
  const [profileForm, setProfileForm] = useState(doctor || defaultDoctor);
  const [cases, setCases] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("patients");
  const [authMode, setAuthMode] = useState("login");
  const [deleteModal, setDeleteModal] = useState(null);
  const [addPatientModal, setAddPatientModal] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (doctor) setProfileForm(doctor);
  }, [doctor]);

  const loadData = async (doctorId, silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [casesRes, patientsRes] = await Promise.all([
        api.listCases(doctorId),
        api.listPatients(doctorId),
      ]);
      setCases(casesRes.cases || []);
      setPatients(patientsRes.patients || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (doctor?.doctor_id) loadData(doctor.doctor_id);
  }, [doctor?.doctor_id]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      let result;
      if (authMode === "register") {
        result = await api.registerDoctor(doctorForm);
      } else if (authMode === "login") {
        result = await api.loginDoctor({
          email: doctorForm.email,
          password: doctorForm.password,
        });
      } else {
        await api.resetPassword({
          email: doctorForm.email,
          new_password: doctorForm.password,
        });
        alert("Credentials updated. Please sign in.");
        setAuthMode("login");
        return;
      }
      saveDoctor(result.doctor);
      setDoctorForm(defaultDoctor);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const result = await api.updateDoctor(doctor.doctor_id, profileForm);
      saveDoctor(result.doctor);
      alert("Clinical profile updated.");
    } catch (e) {
      alert(e.message);
    }
  };

  const createCase = async (e) => {
    e.preventDefault();
    if (!caseForm.patient_id) {
      alert("Please select a patient first.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...caseForm,
        doctor_id: doctor.doctor_id,
        signs: (caseForm.signs || "")
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s),
      };
      const result = await api.createCase(payload);
      await loadData(doctor.doctor_id, true);
      setCaseForm(defaultCase);
      navigate(`/doctor/case/${result.case_id}`);
    } catch (e) {
      console.error("Manual Creation Failed:", e);
      alert("Creation Failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (deleteModal.password !== doctor.password) {
      alert("Unauthorized Access: Invalid Password.");
      return;
    }
    try {
      if (deleteModal.type === "patient") {
        await api.deletePatient(deleteModal.id, {
          email: doctor.email,
          password: deleteModal.password,
        });
      } else {
        await api.deleteCase(deleteModal.id);
      }
      setDeleteModal(null);
      loadData(doctor.doctor_id);
    } catch (e) {
      alert(e.message);
    }
  };

  const groupedByPatient = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      map[p.patient_id] = { patient: p, cases: [] };
    });
    cases.forEach((c) => {
      if (map[c.patient_id]) {
        map[c.patient_id].cases.push(c);
      }
    });
    return Object.values(map).sort((a, b) =>
      a.patient.full_name.localeCompare(b.patient.full_name),
    );
  }, [cases, patients]);

  if (!doctor) {
    return (
      <div className="g-page">
        <div className="g-particles" aria-hidden="true">
          {[...Array(18)].map((_, i) => (
            <div key={i} className="g-particle" style={{ "--i": i }} />
          ))}
        </div>
        <header className="g-header">
          <div className="g-logo">
            <span className="g-logo-name">GAMETION</span>
          </div>
        </header>
        <div className="g-register-screen">
          <div className="g-register-left">
            <div className="g-register-art">
              <div className="g-register-glyph">Gametion</div>
              <h1 className="g-register-title">Clinical Terminal</h1>
              <p className="g-register-desc">
                Secure access for behavioral assessment and patient management.
              </p>
            </div>
          </div>
          <div className="g-register-right">
            <div className="g-panel">
              <h2 className="g-panel-title">
                {authMode === "register"
                  ? "Initialize"
                  : authMode === "login"
                    ? "Access"
                    : "Recover"}
              </h2>
              <form className="g-form" onSubmit={handleAuthSubmit}>
                {authMode === "register" && (
                  <div className="g-field">
                    <label>Clinician Name</label>
                    <input
                      value={doctorForm.name}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, name: e.target.value })
                      }
                      placeholder="Dr. Moreau"
                      required
                    />
                  </div>
                )}
                <div className="g-field">
                  <label>Email</label>
                  <input
                    type="email"
                    value={doctorForm.email}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, email: e.target.value })
                    }
                    placeholder="id@gametion.org"
                    required
                  />
                </div>
                <div className="g-field">
                  <label>Password</label>
                  <input
                    type="password"
                    value={doctorForm.password}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, password: e.target.value })
                    }
                    placeholder="********"
                    required
                  />
                </div>
                <button type="submit" className="g-btn-primary g-btn-full">
                  {authMode === "login"
                    ? "Login"
                    : authMode === "register"
                      ? "Register"
                      : "Reset"}
                </button>
              </form>
              <div
                style={{
                  marginTop: "20px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <button
                  className="g-btn-ghost"
                  onClick={() =>
                    setAuthMode(authMode === "login" ? "register" : "login")
                  }
                >
                  {authMode === "login"
                    ? "New Terminal? Register"
                    : "Existing Terminal? Login"}
                </button>
                {authMode === "login" && (
                  <button
                    className="g-btn-ghost"
                    style={{ opacity: 0.5 }}
                    onClick={() => setAuthMode("forgot")}
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="g-page">
      <div className="g-particles" aria-hidden="true">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="g-particle" style={{ "--i": i }} />
        ))}
      </div>

      <header className="g-header">
        <div className="g-logo">
          <span className="g-logo-name">GAMETION</span>
        </div>
        <div className="g-header-doctor">
          <div className="g-doctor-avatar">{doctor.name[0]}</div>
          <div>
            <div className="g-doctor-name">{doctor.name}</div>
            <div className="g-doctor-clinic">{doctor.email}</div>
          </div>
          <button className="g-btn-ghost" onClick={clearDoctor}>
            LOGOUT
          </button>
        </div>
      </header>

      <div className="g-dashboard">
        <aside className="g-sidebar">
          <nav className="g-nav">
            <button
              className={`g-nav-item ${tab === "patients" || tab === "create" ? "active" : ""}`}
              onClick={() => setTab("patients")}
            >
              PATIENTS
            </button>
            <button
              className={`g-nav-item ${tab === "profile" ? "active" : ""}`}
              onClick={() => setTab("profile")}
            >
              PROFILE
            </button>
            <button
              className={`g-nav-item ${tab === "settings" ? "active" : ""}`}
              onClick={() => setTab("settings")}
            >
              SETTINGS
            </button>
          </nav>
        </aside>

        <main className="g-main">
          {tab === "patients" && (
            <div className="g-section">
              <div
                className="g-section-header"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "30px",
                }}
              >
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "28px",
                    color: "#fff",
                  }}
                >
                  Patient Records
                </h2>
                <div style={{ display: "flex", gap: "12px" }}>
                  <button
                    className="g-btn-ghost"
                    style={{
                      padding: "10px 24px",
                      fontSize: "13px",
                      letterSpacing: "1px",
                      fontWeight: 900,
                    }}
                    onClick={() => setAddPatientModal(true)}
                  >
                    + ADD PATIENT
                  </button>
                  <button
                    className="g-btn-primary"
                    style={{
                      padding: "10px 24px",
                      fontSize: "13px",
                      letterSpacing: "1px",
                      fontWeight: 900,
                    }}
                    onClick={() => {
                      setCaseForm(defaultCase);
                      setTab("create");
                    }}
                  >
                    NEW CASE
                  </button>
                  <button
                    className="g-btn-ghost"
                    style={{
                      padding: "10px 20px",
                      fontSize: "13px",
                      fontWeight: 700,
                    }}
                    onClick={() => loadData(doctor.doctor_id)}
                  >
                    SYNC ARCHIVE
                  </button>
                </div>
              </div>
              {loading ? (
                <div className="g-spinner" />
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "15px",
                  }}
                >
                  {groupedByPatient.map(({ patient, cases: patientCases }) => (
                    <div
                      key={patient.patient_id}
                      className="g-folder"
                      style={{
                        background: "var(--bg-glass)",
                        borderRadius: "var(--radius-md)",
                        border: "1px solid var(--border-mid)",
                      }}
                    >
                      <button
                        onClick={() =>
                          setExpandedFolders({
                            ...expandedFolders,
                            [patient.patient_id]:
                              !expandedFolders[patient.patient_id],
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "16px 20px",
                          display: "flex",
                          alignItems: "center",
                          gap: "15px",
                          textAlign: "left",
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <strong
                            style={{
                              color: "var(--blue-pale)",
                              fontFamily: "var(--font-display)",
                              fontSize: "18px",
                              letterSpacing: "1px",
                            }}
                          >
                            {patient.full_name}
                          </strong>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "var(--text-muted)",
                              fontWeight: 600,
                            }}
                          >
                            {patientCases.length} CASE STUDIES RECORDED - ID:{" "}
                            {patient.patient_id}
                          </div>
                        </div>
                        <button
                          className="g-btn-ghost g-btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCaseForm({
                              ...defaultCase,
                              patient_id: patient.patient_id,
                              patient_label: patient.full_name,
                            });
                            setTab("create");
                          }}
                          style={{ marginRight: "10px", fontSize: "10px" }}
                        >
                          + NEW CASE
                        </button>
                        <button
                          className="g-btn-ghost g-btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteModal({
                              type: "patient",
                              id: patient.patient_id,
                              password: "",
                            });
                          }}
                          style={{
                            marginRight: "10px",
                            fontSize: "10px",
                            color: "var(--rose)",
                            borderColor: "rgba(231, 76, 60, 0.3)",
                          }}
                        >
                          DELETE PATIENT
                        </button>
                        <span>
                          {expandedFolders[patient.patient_id] ? "▲" : "▼"}
                        </span>
                      </button>
                      {expandedFolders[patient.patient_id] && (
                        <div
                          style={{
                            padding: "0 20px 20px",
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fill, minmax(280px, 1fr))",
                            gap: "12px",
                          }}
                        >
                          {patientCases.map((c, idx) => (
                            <div
                              key={c.case_id}
                              className="g-case-card"
                              style={{ background: "rgba(0,0,0,0.2)" }}
                            >
                              <div className="g-case-card-header">
                                <span className="g-case-badge">v2.0</span>
                                <button
                                  onClick={() =>
                                    setDeleteModal({
                                      type: "case",
                                      id: c.case_id,
                                      password: "",
                                    })
                                  }
                                  style={{
                                    color: "var(--rose)",
                                    fontSize: "10px",
                                  }}
                                >
                                  DELETE
                                </button>
                              </div>
                              <div
                                className="g-case-label"
                                style={{
                                  color: "var(--text-primary)",
                                  fontWeight: 800,
                                  fontSize: "15px",
                                  marginBottom: "8px",
                                }}
                              >
                                Case Study {idx + 1}
                              </div>
                              <div
                                className="g-case-story"
                                style={{
                                  color: "var(--text-secondary)",
                                  fontSize: "13px",
                                  minHeight: "36px",
                                }}
                              >
                                {c.story?.title}
                              </div>
                              <Link
                                to={`/doctor/case/${c.case_id}`}
                                className="g-btn-primary g-btn-full"
                                style={{
                                  textAlign: "center",
                                  marginTop: "10px",
                                  fontSize: "12px",
                                }}
                              >
                                OPEN RECORD
                              </Link>
                            </div>
                          ))}
                          {patientCases.length === 0 && (
                            <div
                              style={{
                                color: "var(--text-muted)",
                                fontSize: "12px",
                                padding: "10px",
                              }}
                            >
                              No cases recorded for this patient.
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "create" && (
            <div className="g-section">
              <div className="g-section-header">
                <h2>Initialize New Scenario</h2>
              </div>
              <div className="g-panel">
                <form className="g-form" onSubmit={createCase}>
                  <div className="g-field">
                    <label>Select Patient</label>
                    <select
                      value={caseForm.patient_id || ""}
                      onChange={(e) => {
                        const p = patients.find(
                          (p) => p.patient_id === e.target.value,
                        );
                        setCaseForm({
                          ...caseForm,
                          patient_id: e.target.value,
                          patient_label: p ? p.full_name : "",
                        });
                      }}
                      required
                    >
                      <option value="" disabled>
                        -- Select Existing Patient --
                      </option>
                      {patients.map((p) => (
                        <option key={p.patient_id} value={p.patient_id}>
                          {p.full_name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="g-btn-ghost"
                      style={{ marginTop: "10px", fontSize: "11px" }}
                      onClick={() => setAddPatientModal(true)}
                    >
                      + OR CREATE NEW PATIENT
                    </button>
                  </div>
                  <div className="g-field">
                    <label>Narrative Tone</label>
                    <select
                      value={caseForm.tone}
                      onChange={(e) =>
                        setCaseForm({ ...caseForm, tone: e.target.value })
                      }
                    >
                      <option value="mystery thriller">Mystery Thriller</option>
                      <option value="dreamscape">Dreamscape Fantasy</option>
                      <option value="noir">Noir Cinematic</option>
                      <option value="fantasy">High Fantasy</option>
                      <option value="calm">Clinical Calm</option>
                    </select>
                  </div>
                  <div className="g-field">
                    <label>Observed Signs</label>
                    <input
                      value={caseForm.signs}
                      onChange={(e) =>
                        setCaseForm({ ...caseForm, signs: e.target.value })
                      }
                      placeholder="depression, hesitation"
                    />
                  </div>
                  <div className="g-field">
                    <label>Clinical Goal</label>
                    <textarea
                      rows={3}
                      value={caseForm.issue_text}
                      onChange={(e) =>
                        setCaseForm({ ...caseForm, issue_text: e.target.value })
                      }
                    />
                  </div>
                  <button
                    type="submit"
                    className="g-btn-primary"
                    disabled={loading}
                  >
                    {loading ? "GENERATING STORY..." : "CREATE CASE STUDY"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="g-section">
              <div className="g-section-header">
                <h2>Clinician Profile</h2>
              </div>
              <div className="g-panel">
                <form className="g-form" onSubmit={handleProfileUpdate}>
                  <div className="g-form-row">
                    <div className="g-field">
                      <label>First Name</label>
                      <input
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            name: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="g-field">
                      <label>Surname</label>
                      <input
                        value={profileForm.surname}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            surname: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="g-field">
                    <label>Clinic / Organization</label>
                    <input
                      value={profileForm.clinic_name}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          clinic_name: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="g-field">
                    <label>Degrees / Credentials</label>
                    <input
                      value={profileForm.degree}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          degree: e.target.value,
                        })
                      }
                      placeholder="M.D., Psy.D."
                    />
                  </div>
                  <button type="submit" className="g-btn-primary">
                    SAVE PROFILE
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === "settings" && <SettingsView doctor={doctor} />}
        </main>
      </div>

      {deleteModal && (
        <div className="g-modal-overlay">
          <div className="g-panel g-modal-content">
            <h3 style={{ marginBottom: "10px" }}>
              {deleteModal.type === "patient"
                ? "Delete Patient Record"
                : "Security Verification"}
            </h3>
            <p
              style={{
                fontSize: "12px",
                color: "var(--text-muted)",
                marginBottom: "20px",
              }}
            >
              {deleteModal.type === "patient" ? (
                <>
                  This action will permanently remove:
                  <ul style={{ margin: "10px 0", paddingLeft: "20px" }}>
                    <li>patient profile</li>
                    <li>all associated case studies</li>
                    <li>all generated sessions</li>
                    <li>all reports linked to this patient</li>
                  </ul>
                  This action cannot be undone.
                </>
              ) : (
                "Please enter your terminal password to authorize deletion."
              )}
            </p>
            <form onSubmit={confirmDelete} className="g-form">
              <input
                type="password"
                value={deleteModal.password}
                onChange={(e) =>
                  setDeleteModal({ ...deleteModal, password: e.target.value })
                }
                placeholder="Clinician Password"
                required
                autoFocus
              />
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  className="g-btn-ghost g-btn-full"
                  onClick={() => setDeleteModal(null)}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="g-btn-primary g-btn-full"
                  style={{ background: "var(--rose)" }}
                >
                  {deleteModal.type === "patient"
                    ? "DELETE PATIENT"
                    : "CONFIRM"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PatientCreateModal
        isOpen={addPatientModal}
        onClose={() => setAddPatientModal(false)}
        doctorId={doctor.doctor_id}
        onSuccess={async (newPat) => {
          setPatients((prev) => [newPat, ...prev]);
          setLoading(true);
          try {
            const casePayload = {
              patient_id: newPat.patient_id,
              patient_label: newPat.full_name,
              doctor_id: doctor.doctor_id,
              tone: newPat.preferred_tone || "mystery thriller",
              signs: (newPat.symptoms || "")
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s) || ["baseline"],
              issue_text: newPat.primary_concern || "Initial assessment",
              prompt: `Focus on: ${newPat.preliminary_diagnosis || "baseline patterns"}.`,
              patient_mode: "standard",
            };
            const caseResult = await api.createCase(casePayload);
            await loadData(doctor.doctor_id, true);
            navigate(`/doctor/case/${caseResult.case_id}`);
            alert(
              "Patient registered. Please validate the story to generate a play link.",
            );
          } catch (e) {
            console.error("Case creation failed:", e);
            alert(
              "Patient registered, but automated case creation failed. Please create case manually.",
            );
            setTab("patients");
            loadData(doctor.doctor_id, true);
          } finally {
            setLoading(false);
          }
        }}
      />
    </div>
  );
}

/* ─────────────────────── DOCTOR CASE ─────────────────────── */
function DoctorCase() {
  const { caseId } = useParams();
  const { doctor } = useLocalDoctor();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [patientName, setPatientName] = useState("");
  const [sessionLink, setSessionLink] = useState("");
  const [report, setReport] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isValidating, setIsValidating] = useState(false);
  const [storyValidated, setStoryValidated] = useState(false);
  const [playLinkGenerated, setPlayLinkGenerated] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const res = await api.getCase(caseId);
      setData(res);
      setPatientName(res.patient_label);
      if (res.story) setEditForm(JSON.parse(JSON.stringify(res.story)));

      // Removed automatic restoration of playLinkGenerated and sessionLink
      // to enforce manual validation -> generation -> launch flow.
    } catch (e) {
      console.error("Failed to load case:", e);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    load();

    // Listen for session completion from other tabs (BroadcastChannel)
    const handleSync = (msg) => {
      if (msg.data.type === "SESSION_COMPLETE") {
        console.log(">>> [SYNC] Session complete received, reloading...");
        load();
      }
    };
    syncChannel.addEventListener("message", handleSync);

    // Force refresh when tab regained focus
    const handleFocus = () => {
      console.log(">>> [FOCUS] Tab focused, refreshing clinical data...");
      load();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      syncChannel.removeEventListener("message", handleSync);
      window.removeEventListener("focus", handleFocus);
    };
  }, [load]);

  const handleValidateStory = async () => {
    setIsValidating(true);
    setValidationErrors([]);
    const errors = [];
    const s = data.story;

    if (!s.stages || s.stages.length === 0) {
      errors.push("Story architecture missing stages.");
    } else {
      s.stages.forEach((stage, i) => {
        if (!stage.title) errors.push(`Stage ${i + 1}: Missing title.`);
        if (!stage.checkpoint) {
          errors.push(`Stage ${i + 1}: Missing checkpoint.`);
        } else {
          if (!stage.checkpoint.narrative)
            errors.push(`Stage ${i + 1}: Empty narrative checkpoint.`);
          if (
            !stage.checkpoint.options ||
            stage.checkpoint.options.length === 0
          ) {
            errors.push(`Stage ${i + 1}: No response options provided.`);
          } else {
            stage.checkpoint.options.forEach((opt, oi) => {
              if (!opt.text || !opt.text.trim())
                errors.push(`Stage ${i + 1}, Option ${oi + 1}: Missing text.`);
            });
          }
        }
      });
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      setIsValidating(false);
      return;
    }

    try {
      await api.updateCase(caseId, { approved: true });
      setData((prev) => ({
        ...prev,
        approved: true,
      }));
      setStoryValidated(true);
      load();
    } catch (e) {
      setValidationErrors([e.message]);
    } finally {
      setIsValidating(false);
    }
  };

  const saveStoryChanges = async () => {
    try {
      await api.updateCase(caseId, { story: editForm });
      alert("Story updated successfully.");
      setIsEditing(false);
      setStoryValidated(false); // Re-validate after edits
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const createSession = async () => {
    try {
      const res = await api.createSession({
        case_id: caseId,
        patient_name: patientName,
      });
      setSessionLink(`${window.location.origin}${res.play_url}`);
      setPlayLinkGenerated(true);
    } catch (e) {
      alert("Failed to generate link.");
    }
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (deleteModal.password !== doctor.password) {
      alert("Invalid password.");
      return;
    }
    try {
      await api.deleteSession(deleteModal.id);
      setDeleteModal(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading || !data)
    return (
      <div className="g-page g-centered">
        <div className="g-spinner" />
      </div>
    );

  return (
    <div className="g-page">
      <header className="g-header">
        <Link to="/" className="g-btn-ghost">
          BACK TO ARCHIVE
        </Link>
        <div className="g-logo">
          <span className="g-logo-name">GAMETION</span>
        </div>
        <div className="g-case-badge-header">{data.patient_label}</div>
      </header>

      {isEditing && editForm ? (
        <div
          className="g-modal-overlay"
          style={{
            alignItems: "flex-start",
            paddingTop: "5vh",
            overflowY: "auto",
          }}
        >
          <div
            className="g-panel"
            style={{ width: "90%", maxWidth: "1200px", marginBottom: "5vh" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "30px",
                borderBottom: "1px solid var(--border-mid)",
                paddingBottom: "20px",
              }}
            >
              <h2 style={{ fontFamily: "var(--font-display)" }}>
                Story Architecture Editor
              </h2>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  className="g-btn-ghost"
                  onClick={() => setIsEditing(false)}
                >
                  DISCARD
                </button>
                <button className="g-btn-primary" onClick={saveStoryChanges}>
                  COMMIT CHANGES
                </button>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "30px",
              }}
            >
              <div className="g-form">
                <div className="g-field">
                  <label>Operation Title</label>
                  <input
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                  />
                </div>
                <div className="g-field">
                  <label>Clinical Summary</label>
                  <textarea
                    rows={4}
                    value={editForm.summary}
                    onChange={(e) =>
                      setEditForm({ ...editForm, summary: e.target.value })
                    }
                  />
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                }}
              >
                {editForm.stages.map((s, i) => (
                  <div
                    key={s.id}
                    style={{
                      padding: "20px",
                      background: "rgba(0,0,0,0.2)",
                      borderRadius: "15px",
                      border: "1px solid var(--border-dim)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "15px",
                        marginBottom: "15px",
                      }}
                    >
                      <div
                        className="g-stage-num"
                        style={{
                          width: "30px",
                          height: "30px",
                          fontSize: "12px",
                        }}
                      >
                        {i + 1}
                      </div>
                      <input
                        className="g-botw-textarea"
                        style={{ fontWeight: 800, flex: 1 }}
                        value={s.title}
                        onChange={(e) => {
                          const next = { ...editForm };
                          next.stages[i].title = e.target.value;
                          setEditForm(next);
                        }}
                      />
                    </div>
                    <div className="g-field" style={{ marginBottom: "15px" }}>
                      <label style={{ fontSize: "10px" }}>
                        Narrative Checkpoint
                      </label>
                      <textarea
                        className="g-botw-textarea"
                        rows={3}
                        value={s.checkpoint.narrative}
                        onChange={(e) => {
                          const next = { ...editForm };
                          next.stages[i].checkpoint.narrative = e.target.value;
                          setEditForm(next);
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr",
                        gap: "10px",
                      }}
                    >
                      {s.checkpoint.options.map((opt, oi) => (
                        <div key={opt.id} className="g-field">
                          <label style={{ fontSize: "10px" }}>
                            Option {oi + 1}
                          </label>
                          <input
                            className="g-botw-textarea"
                            style={{ fontSize: "11px" }}
                            value={opt.text}
                            onChange={(e) => {
                              const next = { ...editForm };
                              next.stages[i].checkpoint.options[oi].text =
                                e.target.value;
                              setEditForm(next);
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="g-case-hero">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div>
            <div className="g-eyebrow">Clinical Record</div>
            <h1 className="g-case-title">{data.story.title}</h1>
            <p className="g-case-summary">{data.story.summary}</p>
          </div>
          <button className="g-btn-ghost" onClick={() => setIsEditing(true)}>
            EDIT STORY
          </button>
        </div>
      </div>

      <div className="g-case-body">
        <div className="g-stages-panel">
          <h3 className="g-panel-heading">Story Architecture</h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            {data.story.stages.map((s, i) => (
              <div key={s.id} className="g-stage-card">
                <div className="g-stage-num">{i + 1}</div>
                <div className="g-stage-content">
                  <div className="g-stage-title">{s.title}</div>
                  <p className="g-stage-narrative">{s.checkpoint.narrative}</p>
                  <div
                    style={{ display: "flex", gap: "10px", marginTop: "10px" }}
                  >
                    {s.checkpoint.options.map((o) => (
                      <span
                        key={o.id}
                        className="g-case-badge"
                        style={{ fontSize: "9px", opacity: 0.7 }}
                      >
                        {o.text}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="g-controls-panel">
          <div className="g-panel">
            <h3 className="g-panel-heading">Patient Profile</h3>
            <div
              style={{
                padding: "15px",
                background: "rgba(255,255,255,0.05)",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "var(--blue-pale)",
                }}
              >
                {data.patient_label}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: "var(--text-muted)",
                  marginTop: "4px",
                }}
              >
                PATIENT ID: {data.patient_id}
              </div>
            </div>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {!storyValidated && (
                <button
                  className="g-btn-primary g-btn-full"
                  style={{
                    background: "var(--blue)",
                    border: "1px solid var(--blue-pale)",
                  }}
                  onClick={handleValidateStory}
                  disabled={isValidating}
                >
                  {isValidating ? "VALIDATING..." : "VALIDATE STORY"}
                </button>
              )}

              {validationErrors.length > 0 && (
                <div
                  className="g-panel"
                  style={{
                    background: "rgba(231, 76, 60, 0.1)",
                    border: "1px solid var(--rose)",
                    padding: "15px",
                    animation: "fadeIn 0.5s ease-out",
                  }}
                >
                  <div
                    style={{
                      color: "var(--rose)",
                      fontWeight: 800,
                      fontSize: "11px",
                      marginBottom: "10px",
                    }}
                  >
                    ERROR — STORY VALIDATION FAILED
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "15px",
                      fontSize: "10px",
                      color: "#fff",
                      opacity: 0.8,
                    }}
                  >
                    {validationErrors.map((err, idx) => (
                      <li key={idx} style={{ marginBottom: "4px" }}>
                        {err}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {storyValidated && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px",
                    background: "rgba(58, 232, 204, 0.1)",
                    borderRadius: "8px",
                    border: "1px solid var(--teal)",
                    animation: "fadeIn 0.5s ease-out",
                    marginBottom: "5px",
                  }}
                >
                  <span style={{ fontSize: "18px" }}>OK</span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 800,
                      color: "var(--teal)",
                      letterSpacing: "1px",
                    }}
                  >
                    STORY VALIDATED AND SECURE
                  </span>
                </div>
              )}

              {storyValidated && (
                <button
                  className="g-btn-primary g-btn-full"
                  onClick={createSession}
                >
                  Generate Play Link
                </button>
              )}
            </div>
            {playLinkGenerated && sessionLink && (
              <div
                style={{
                  marginTop: "15px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  animation: "fadeIn 0.5s ease-out",
                }}
              >
                <div
                  className="g-link-box"
                  style={{ wordBreak: "break-all", fontSize: "10px" }}
                >
                  {sessionLink}
                </div>
                <button
                  className="g-btn-accent g-btn-full"
                  onClick={() =>
                    navigate(sessionLink.replace(window.location.origin, ""))
                  }
                >
                  LAUNCH SESSION
                </button>
              </div>
            )}
          </div>
          <div className="g-panel" style={{ marginTop: "20px" }}>
            <CaseReports
              sessions={data.sessions}
              onDelete={(sid) => setDeleteModal({ id: sid, password: "" })}
              doctor={doctor}
              onRefresh={load}
            />
          </div>
        </div>
      </div>

      {deleteModal && (
        <div className="g-modal-overlay">
          <div className="g-panel g-modal-content">
            <h3>Verify Authorization</h3>
            <form onSubmit={confirmDelete} className="g-form">
              <input
                type="password"
                value={deleteModal.password}
                onChange={(e) =>
                  setDeleteModal({ ...deleteModal, password: e.target.value })
                }
                placeholder="Clinician Password"
                required
                autoFocus
              />
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  className="g-btn-ghost g-btn-full"
                  onClick={() => setDeleteModal(null)}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="g-btn-primary g-btn-full"
                  style={{ background: "var(--rose)" }}
                >
                  DELETE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function CaseReports({ sessions, onDelete, doctor, onRefresh }) {
  const [activeSession, setActiveSession] = useState(null);
  const [viewMode, setViewMode] = useState(null);
  const [aiReport, setAiReport] = useState(null);
  const [doctorReport, setDoctorReport] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editThoughts, setEditThoughts] = useState("");
  const [loading, setLoading] = useState(false);
  const [securityModal, setSecurityModal] = useState(null); // { type: 'edit'|'delete', sessionId: string }
  const [verifyPassword, setVerifyPassword] = useState("");

  const fetchReports = async (sessionId) => {
    setLoading(true);
    try {
      const [ai, doc] = await Promise.all([
        api.getSystemReport(sessionId).catch(() => null),
        api.getDoctorReport(sessionId).catch(() => null),
      ]);
      setAiReport(ai);
      setDoctorReport(doc);
      if (doc) {
        setEditContent(doc.content);
        setEditThoughts(doc.doctor_thoughts);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDoctorReport = async () => {
    try {
      await api.updateDoctorReport(activeSession.session_id, {
        content: editContent,
        doctor_thoughts: editThoughts,
      });
      alert("Doctor report updated and versioned.");
      fetchReports(activeSession.session_id);
      setViewMode("doctor");
    } catch (e) {
      alert(e.message);
    }
  };

  const downloadReport = (sessionId, type, format) => {
    const url = `http://localhost:8000/api/reports/${type}/${sessionId}/export?format=${format}`;
    window.open(url, "_blank");
  };

  const handleSecurityVerify = async (e) => {
    e.preventDefault();
    if (verifyPassword !== doctor.password) {
      alert("Doctor Verification Failed: Invalid Credentials.");
      return;
    }
    const { type, sessionId } = securityModal;
    setSecurityModal(null);
    setVerifyPassword("");
    if (type === "delete") {
      onDelete(sessionId);
    } else if (type === "edit") {
      await fetchReports(sessionId);
      const session = sessions.find((s) => s.session_id === sessionId);
      setActiveSession(session);
      setViewMode("edit_doctor");
    }
  };

  const timelineGroups = useMemo(() => {
    const groups = {};
    (sessions || []).forEach((s) => {
      const date = new Date(s.created_at);
      const monthYear = date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      });
      if (!groups[monthYear]) groups[monthYear] = [];
      groups[monthYear].push(s);
    });
    return Object.entries(groups).sort(
      (a, b) => new Date(b[0]) - new Date(a[0]),
    );
  }, [sessions]);

  // For "Patient Reports" section - show all sessions that are finished or have reports
  const completedSessions = useMemo(
    () => (sessions || []).filter((s) => s.completed || s.status === "COMPLETED" || s.has_reports),
    [sessions],
  );

  return (
    <div className="g-reports">
      {/* SECTION 1: TIMELINE */}
      <div className="g-panel" style={{ marginBottom: "20px" }}>
        <h3 className="g-panel-heading">Patient Session Timeline</h3>
        <div
          className="g-timeline"
          style={{ display: "flex", flexDirection: "column", gap: "20px" }}
        >
          {timelineGroups.map(([month, items]) => (
            <div key={month} className="g-timeline-month">
              <div
                className="g-eyebrow"
                style={{ marginBottom: "10px", color: "var(--blue-pale)" }}
              >
                {month}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  borderLeft: "2px solid var(--border-dim)",
                  paddingLeft: "15px",
                }}
              >
                {items.map((session) => (
                  <div
                    key={session.session_id}
                    className="g-session-row"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      padding: "12px",
                      borderRadius: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: "14px" }}>
                        Session on{" "}
                        {new Date(session.created_at).toLocaleDateString()}
                      </strong>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                        {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {session.story_title && ` — ${session.story_title}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {(sessions || []).length === 0 && (
            <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>
              No sessions recorded yet.
            </p>
          )}
        </div>
      </div>

      {/* SECTION 2: PATIENT REPORTS */}
      <div className="g-panel">
        <h3 className="g-panel-heading">Patient Reports</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {completedSessions.map((session) => (
            <div
              key={session.session_id}
              className="g-report-card"
              style={{
                background: "rgba(0,0,0,0.2)",
                padding: "20px",
                borderRadius: "10px",
                border: "1px solid var(--border-dim)",
              }}
            >
              <div
                style={{
                  color: "var(--text-muted)",
                  fontSize: "11px",
                  fontWeight: 800,
                  marginBottom: "15px",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  paddingBottom: "10px",
                }}
              >
                SESSION DATA CAPTURED:{" "}
                {new Date(session.created_at).toLocaleString()}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                }}
              >
                {/* AI REPORT CARD */}
                <div
                  className="g-panel"
                  style={{ background: "rgba(255,255,255,0.02)" }}
                >
                  <h4
                    className="g-eyebrow"
                    style={{ color: "var(--teal)", marginBottom: "15px" }}
                  >
                    AI GENERATED REPORT
                  </h4>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "var(--text-muted)",
                      marginBottom: "20px",
                    }}
                  >
                    Forensic baseline analysis generated by neural engine.
                    Immutable record.
                  </p>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      className="g-btn-ghost g-btn-sm"
                      onClick={() => {
                        setActiveSession(session);
                        fetchReports(session.session_id);
                        setViewMode("ai");
                      }}
                    >
                      VIEW
                    </button>
                    <button
                      className="g-btn-ghost g-btn-sm"
                      onClick={() =>
                        downloadReport(session.session_id, "system", "json")
                      }
                    >
                      DOWNLOAD
                    </button>
                  </div>
                </div>

                {/* DOCTOR REPORT CARD */}
                <div
                  className="g-panel"
                  style={{ background: "rgba(255,255,255,0.02)" }}
                >
                  <h4
                    className="g-eyebrow"
                    style={{ color: "var(--blue-pale)", marginBottom: "15px" }}
                  >
                    DOCTOR CLINICAL REPORT
                  </h4>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "var(--text-muted)",
                      marginBottom: "20px",
                    }}
                  >
                    Professional clinical assessment and therapy
                    recommendations.
                  </p>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      className="g-btn-ghost g-btn-sm"
                      onClick={() => {
                        setActiveSession(session);
                        fetchReports(session.session_id);
                        setViewMode("doctor");
                      }}
                    >
                      VIEW
                    </button>
                    <button
                      className="g-btn-ghost g-btn-sm"
                      onClick={() => {
                        setSecurityModal({
                          type: "edit",
                          sessionId: session.session_id,
                        });
                      }}
                    >
                      EDIT
                    </button>
                    <button
                      className="g-btn-ghost g-btn-sm"
                      onClick={() =>
                        downloadReport(session.session_id, "doctor", "json")
                      }
                    >
                      DOWNLOAD
                    </button>
                    <button
                      className="g-btn-ghost g-btn-sm"
                      style={{ color: "var(--rose)" }}
                      onClick={() => {
                        setSecurityModal({
                          type: "delete",
                          sessionId: session.session_id,
                        });
                      }}
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {completedSessions.length === 0 && (
            <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>
              No reports available. Sessions must be completed to generate AI
              analysis.
            </p>
          )}
        </div>
      </div>

      {securityModal && (
        <div className="g-modal-overlay" style={{ zIndex: 4000 }}>
          <div className="g-panel g-modal-content" style={{ maxWidth: "400px" }}>
            <h3 style={{ marginBottom: "10px" }}>
              Doctor Verification Required
            </h3>
            <p
              style={{
                fontSize: "12px",
                color: "var(--text-muted)",
                marginBottom: "20px",
              }}
            >
              Please enter your terminal password to authorize this clinical
              action.
            </p>
            <form className="g-form" onSubmit={handleSecurityVerify}>
              <div className="g-field">
                <label>Password</label>
                <input
                  type="password"
                  value={verifyPassword}
                  onChange={(e) => setVerifyPassword(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button
                  type="button"
                  className="g-btn-ghost g-btn-full"
                  onClick={() => {
                    setSecurityModal(null);
                    setVerifyPassword("");
                  }}
                >
                  CANCEL
                </button>
                <button type="submit" className="g-btn-primary g-btn-full">
                  VERIFY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeSession && viewMode && (
        <div className="g-modal-overlay" style={{ zIndex: 3000 }}>
          <div
            className="g-panel g-modal-content"
            style={{
              width: "90%",
              maxWidth: "900px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div className="g-section-header">
              <h3>
                {viewMode === "ai"
                  ? "System Generated Report"
                  : "Doctor Assessment"}{" "}
                - {new Date(activeSession.created_at).toLocaleDateString()}
              </h3>
              <button
                className="g-btn-ghost"
                onClick={() => {
                  setActiveSession(null);
                  setViewMode(null);
                }}
              >
                X
              </button>
            </div>
            {loading ? (
              <div className="g-spinner" />
            ) : (
              <div className="g-report-view">
                {viewMode === "ai" && aiReport && (
                  <div className="g-ai-report" style={{ color: "#fff", fontFamily: "var(--font-mono)" }}>
                    <div
                      style={{
                        background: "rgba(58, 232, 204, 0.05)",
                        border: "1px solid var(--teal)",
                        padding: "20px",
                        marginBottom: "30px",
                        borderRadius: "8px",
                      }}
                    >
                      <h2 style={{ color: "var(--teal)", margin: "0 0 10px 0", fontSize: "18px", letterSpacing: "2px" }}>
                        GAMETION BEHAVIORAL ANALYSIS REPORT
                      </h2>
                      <p style={{ fontSize: "11px", color: "var(--teal)", opacity: 0.7, margin: 0 }}>
                        {aiReport.clinical_disclaimer}
                      </p>
                    </div>

                    {/* PATIENT INFORMATION */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>PATIENT INFORMATION</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", fontSize: "13px", marginTop: "15px" }}>
                        {Object.entries(aiReport.patient_information || {}).map(([k, v]) => (
                          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px", background: "rgba(255,255,255,0.02)" }}>
                            <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>{k.replace(/_/g, " ").toUpperCase()}</span>
                            <span style={{ fontWeight: 700 }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SESSION SUMMARY */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>SESSION SUMMARY</h4>
                      <p style={{ fontSize: "14px", lineHeight: "1.8", marginTop: "15px", color: "rgba(255,255,255,0.9)" }}>
                        {aiReport.session_summary}
                      </p>
                    </div>

                    {/* BEHAVIORAL OBSERVATIONS */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>BEHAVIORAL OBSERVATIONS</h4>
                      <ul style={{ marginTop: "15px", paddingLeft: "20px", color: "rgba(255,255,255,0.8)" }}>
                        {(aiReport.behavioral_observations || []).map((obs, i) => (
                          <li key={i} style={{ marginBottom: "12px", fontSize: "13px", lineHeight: "1.5" }}>{obs}</li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px", marginBottom: "40px" }}>
                      {/* EMOTIONAL RESPONSE */}
                      <div className="g-report-section">
                        <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>EMOTIONAL RESPONSE ANALYSIS</h4>
                        <p style={{ fontSize: "13px", lineHeight: "1.6", marginTop: "15px" }}>{aiReport.emotional_response_analysis?.interpretation}</p>
                        <div style={{ marginTop: "15px" }}>
                          {(aiReport.emotional_response_analysis?.indicators || []).map((ind, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", padding: "6px", background: "rgba(255,255,255,0.03)", marginBottom: "4px" }}>
                              <span>{ind.category}</span>
                              <span style={{ color: ind.severity === "Elevated" ? "var(--rose)" : "var(--teal)" }}>{ind.severity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* COGNITIVE RESPONSE */}
                      <div className="g-report-section">
                        <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>COGNITIVE RESPONSE ANALYSIS</h4>
                        <p style={{ fontSize: "13px", lineHeight: "1.6", marginTop: "15px" }}>{aiReport.cognitive_response_analysis}</p>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px", marginBottom: "40px" }}>
                      {/* INTERACTION ANALYSIS */}
                      <div className="g-report-section">
                        <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>INTERACTION ANALYSIS</h4>
                        <p style={{ fontSize: "13px", lineHeight: "1.6", marginTop: "15px" }}>{aiReport.interaction_analysis}</p>
                      </div>
                      {/* MOVEMENT & NAVIGATION */}
                      <div className="g-report-section">
                        <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>MOVEMENT & NAVIGATION ANALYSIS</h4>
                        <p style={{ fontSize: "13px", lineHeight: "1.6", marginTop: "15px" }}>{aiReport.movement_analysis}</p>
                      </div>
                    </div>

                    {/* DECISION MAPPING */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>DECISION MAPPING</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "15px", marginTop: "15px" }}>
                        {(aiReport.decision_mapping?.mapping || []).map((m, i) => (
                          <div key={i} style={{ background: "rgba(0,0,0,0.2)", padding: "15px", borderRadius: "8px", textAlign: "center", border: aiReport.decision_mapping.dominant_tendency === m.type ? "1px solid var(--teal)" : "1px solid transparent" }}>
                            <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>{m.type.toUpperCase()}</div>
                            <div style={{ fontSize: "18px", fontWeight: 800, marginTop: "5px" }}>{m.frequency}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* PSYCHOLOGICAL PATTERN MAPPING */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>PSYCHOLOGICAL PATTERN MAPPING</h4>
                      <div style={{ marginTop: "15px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                        {(aiReport.psychological_pattern_mapping || []).map((p, i) => (
                          <div key={i}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "11px" }}>
                              <span>{p.tendency}</span>
                              <span style={{ fontWeight: 800 }}>{Math.round(p.score * 100)}%</span>
                            </div>
                            <div style={{ height: "4px", background: "rgba(255,255,255,0.1)", borderRadius: "2px" }}>
                              <div style={{ height: "100%", width: `${p.score * 100}%`, background: p.score > 0.7 ? "var(--rose)" : "var(--teal)", borderRadius: "2px" }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI NARRATIVE INTERPRETATION */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>AI NARRATIVE INTERPRETATION</h4>
                      <p style={{ fontSize: "14px", lineHeight: "1.8", marginTop: "15px", color: "rgba(255,255,255,0.9)" }}>
                        {aiReport.narrative_interpretation}
                      </p>
                    </div>

                    {/* CLINICAL ATTENTION AREAS */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--rose)", borderBottom: "1px solid rgba(231, 76, 60, 0.2)", paddingBottom: "10px" }}>CLINICAL ATTENTION AREAS</h4>
                      <ul style={{ marginTop: "15px", paddingLeft: "20px" }}>
                        {(aiReport.clinical_attention_areas || []).map((area, i) => (
                          <li key={i} style={{ marginBottom: "10px", fontSize: "13px", color: "var(--rose)" }}>{area}</li>
                        ))}
                      </ul>
                    </div>

                    {/* SESSION PATH SUMMARY */}
                    <div className="g-report-section" style={{ marginBottom: "40px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px" }}>SESSION PATH SUMMARY</h4>
                      <div style={{ marginTop: "15px", fontSize: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        {(aiReport.session_path_summary || []).map((step, i) => (
                          <div key={i} style={{ padding: "10px", background: "rgba(255,255,255,0.02)", borderRadius: "4px" }}>
                            {step}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* FINAL SUMMARY */}
                    <div className="g-report-section" style={{ marginBottom: "40px", padding: "20px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px" }}>
                      <h4 className="g-eyebrow" style={{ color: "var(--teal)", marginBottom: "15px" }}>FINAL PROFESSIONAL SUMMARY</h4>
                      <p style={{ fontSize: "15px", fontWeight: "bold", lineHeight: "1.7", margin: 0 }}>
                        {aiReport.final_summary}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "10px", marginTop: "30px" }}>
                      <button className="g-btn-ghost" onClick={() => window.print()}>PRINT FORMAL RECORD</button>
                      <button className="g-btn-ghost" onClick={() => downloadReport(activeSession.session_id, "system", "json")}>EXPORT CLINICAL DATA</button>
                    </div>
                  </div>
                )}
                {viewMode === "compare" && aiReport && doctorReport && (
                  <div className="g-compare-view">
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
                      <div className="g-panel" style={{ background: "rgba(58, 232, 204, 0.05)", border: "1px solid var(--teal)" }}>
                        <h4 className="g-eyebrow" style={{ color: "var(--teal)", marginBottom: "15px" }}>System AI Evidence</h4>
                        <div className="g-report-section">
                          <label style={{ fontSize: "10px", color: "var(--text-muted)" }}>OBSERVED BEHAVIOR</label>
                          <p style={{ fontSize: "13px", lineHeight: "1.6" }}>{aiReport.behavioral_summary}</p>
                        </div>
                        <div className="g-report-section" style={{ marginTop: "15px" }}>
                          <label style={{ fontSize: "10px", color: "var(--text-muted)" }}>EMOTIONAL PATTERNS</label>
                          <p style={{ fontSize: "13px", lineHeight: "1.6" }}>{aiReport.emotional_pattern_analysis}</p>
                        </div>
                      </div>
                      <div className="g-panel" style={{ background: "rgba(52, 152, 219, 0.05)", border: "1px solid var(--blue-pale)" }}>
                        <h4 className="g-eyebrow" style={{ color: "var(--blue-pale)", marginBottom: "15px" }}>Clinical Interpretation</h4>
                        <div className="g-report-section">
                          <label style={{ fontSize: "10px", color: "var(--text-muted)" }}>DOCTOR'S ASSESSMENT</label>
                          <p style={{ fontSize: "13px", lineHeight: "1.6" }}>{doctorReport.content}</p>
                        </div>
                        <div className="g-report-section" style={{ marginTop: "15px" }}>
                          <label style={{ fontSize: "10px", color: "var(--text-muted)" }}>PRIVATE CLINICAL NOTES</label>
                          <p style={{ fontSize: "13px", lineHeight: "1.6", color: "var(--blue-pale)" }}>{doctorReport.doctor_thoughts || "None."}</p>
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: "20px", textAlign: "center" }}>
                      <button className="g-btn-ghost" onClick={() => setViewMode("ai")}>Back to AI Report</button>
                      <button className="g-btn-ghost" onClick={() => setViewMode("doctor")} style={{ marginLeft: "10px" }}>Back to Clinical Report</button>
                    </div>
                  </div>
                )}
                {viewMode === "doctor" && doctorReport && (
                  <div className="g-doctor-report">
                    <div className="g-report-section">
                      <h4 className="g-eyebrow">Clinical Assessment Content</h4>
                      <p
                        style={{
                          whiteSpace: "pre-wrap",
                          fontSize: "14px",
                          lineHeight: "1.6",
                        }}
                      >
                        {doctorReport.content}
                      </p>
                    </div>
                    <div
                      className="g-report-section"
                      style={{ marginTop: "20px" }}
                    >
                      <h4 className="g-eyebrow">Doctor's Private Thoughts</h4>
                      <p
                        style={{
                          whiteSpace: "pre-wrap",
                          fontSize: "14px",
                          lineHeight: "1.6",
                          color: "var(--blue-pale)",
                        }}
                      >
                        {doctorReport.doctor_thoughts ||
                          "No private thoughts recorded."}
                      </p>
                    </div>
                    <div
                      className="g-report-section"
                      style={{ marginTop: "30px" }}
                    >
                      <h4 className="g-eyebrow">Version History</h4>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        {doctorReport.versions.map((v) => (
                          <div
                            key={v.version}
                            style={{
                              fontSize: "12px",
                              padding: "8px",
                              background: "rgba(255,255,255,0.05)",
                              borderRadius: "4px",
                            }}
                          >
                            Version {v.version} -{" "}
                            {new Date(v.updated_at).toLocaleString()}
                          </div>
                        ))}
                        {doctorReport.versions.length === 0 && (
                          <p
                            style={{
                              fontSize: "12px",
                              color: "var(--text-muted)",
                            }}
                          >
                            No previous versions.
                          </p>
                        )}
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: "30px",
                        display: "flex",
                        gap: "10px",
                      }}
                    >
                      <button
                        className="g-btn-primary"
                        onClick={() => setViewMode("edit_doctor")}
                      >
                        Edit Report
                      </button>
                      <button
                        className="g-btn-ghost"
                        onClick={() =>
                          downloadReport(
                            activeSession.session_id,
                            "doctor",
                            "json",
                          )
                        }
                      >
                        Download JSON
                      </button>
                      <button
                        className="g-btn-ghost"
                        onClick={() =>
                          downloadReport(
                            activeSession.session_id,
                            "doctor",
                            "csv",
                          )
                        }
                      >
                        Download CSV
                      </button>
                    </div>
                  </div>
                )}
                {viewMode === "edit_doctor" && (
                  <div className="g-form">
                    <div className="g-field">
                      <label>Clinical Assessment Content</label>
                      <textarea
                        rows={10}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                      />
                    </div>
                    <div className="g-field">
                      <label>Doctor's Private Thoughts</label>
                      <textarea
                        rows={4}
                        value={editThoughts}
                        onChange={(e) => setEditThoughts(e.target.value)}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "15px",
                        marginTop: "20px",
                      }}
                    >
                      <button
                        className="g-btn-ghost g-btn-full"
                        onClick={() => setViewMode("doctor")}
                      >
                        CANCEL
                      </button>
                      <button
                        className="g-btn-primary g-btn-full"
                        onClick={handleUpdateDoctorReport}
                      >
                        SAVE VERSION
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────── WORLD GEOMETRY (built once, never rebuilt) ─────────────────────── */

/**
 * WORLD LAYOUT (x positions, world width = 4000):
 *
 * Ground start: x=0
 * Pipe 1: x=550  (left side, well away from bridge zone)
 * Pipe 2: x=950
 * Pipe 3: x=1350
 * Pipe 4: x=1750
 *
 * Water pit 1: x=2200, w=180  <-- large gap from last pipe
 * Bridge platform 1: x=2168, y=300
 *
 * Water pit 2: x=2600, w=180
 * Bridge platform 2: x=2568, y=300
 *
 * Water pit 3: x=3000, w=180
 * Bridge platform 3: x=2968, y=300
 *
 * Flagpole: x=3500
 * Castle: x=3700
 *
 * Minimum gap between last pipe (x=1750+64=1814) and first water pit (x=2200) = 386px
 * This gives a clear, visible walking gap.
 */
function buildWorldGeometry() {
  const GROUND_Y = 440;
  const WORLD_W = 4000;

  // Pipes: x position, height. Kept LEFT of x=2000, well away from bridges.
  const pipes = [
    { x: 550, h: 64 },
    { x: 950, h: 96 },
    { x: 1350, h: 64 },
    { x: 1750, h: 96 },
  ];

  // Water pits (gaps in the ground) - start at x=2200, well right of pipes
  const waterPits = [
    { x: 2200, w: 180 },
    { x: 2600, w: 180 },
    { x: 3000, w: 180 },
  ];

  // Bridge platforms above each water pit
  const platforms = waterPits.map((pit) => ({
    x: pit.x - 32,
    y: GROUND_Y - 140,
    w: pit.w + 64,
    h: 20,
  }));

  // Stairs near flagpole
  const stairs = [];
  const stairStartX = 3250;
  for (let i = 0; i < 6; i++) {
    stairs.push({
      x: stairStartX + i * 32,
      y: GROUND_Y - (i + 1) * 32,
      w: (6 - i) * 32,
      h: (i + 1) * 32,
    });
  }

  const flagpoleX = 3500;
  const castleX = 3700;

  // Pre-built solid collision list (used every frame, never rebuilt)
  const collisionList = [
    ...platforms.map((p) => ({
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      isStatic: true,
    })),
    ...pipes.map((p) => ({
      x: p.x,
      y: GROUND_Y - p.h,
      w: 64,
      h: p.h,
      isStatic: true,
    })),
    ...stairs.map((s) => ({ x: s.x, y: s.y, w: s.w, h: s.h, isStatic: true })),
  ];

  return {
    width: WORLD_W,
    groundY: GROUND_Y,
    pipes,
    waterPits,
    platforms,
    stairs,
    flagpoleX,
    castleX,
    collisionList,
  };
}

// Singleton – built once at module load, never re-created
const WORLD = buildWorldGeometry();

/* ─────────────────────── NPC PATROL BOUNDS ─────────────────────── */
/**
 * Each NPC gets a strict patrol range [minX, maxX] that:
 * - stays on solid ground only
 * - does not overlap any water pit
 * - does not overlap any pipe hitbox
 * The NPC reverses direction the instant nextX would leave this range.
 */
function computeNpcPatrolBounds(baseX) {
  const PIPE_PAD = 20; // extra clearance from pipe edge
  const WATER_PAD = 30; // extra clearance from water edge
  const NPC_HALF = 20; // half-width of NPC sprite

  let minX = baseX - 120;
  let maxX = baseX + 120;

  // Clamp away from pipes
  for (const pipe of WORLD.pipes) {
    const pipeLeft = pipe.x - NPC_HALF - PIPE_PAD;
    const pipeRight = pipe.x + 64 + NPC_HALF + PIPE_PAD;
    // If base is to the left of pipe, shrink maxX
    if (baseX < pipe.x && maxX > pipeLeft) maxX = pipeLeft;
    // If base is to the right of pipe, push minX right
    if (baseX > pipe.x + 64 && minX < pipeRight) minX = pipeRight;
  }

  // Clamp away from water pits
  for (const pit of WORLD.waterPits) {
    const pitLeft = pit.x - NPC_HALF - WATER_PAD;
    const pitRight = pit.x + pit.w + NPC_HALF + WATER_PAD;
    if (baseX < pit.x && maxX > pitLeft) maxX = pitLeft;
    if (baseX > pit.x + pit.w && minX < pitRight) minX = pitRight;
  }

  // World bounds
  minX = Math.max(40, minX);
  maxX = Math.min(WORLD.width - 40, maxX);

  // Safety: ensure range is valid
  if (minX > maxX) {
    minX = baseX - 20;
    maxX = baseX + 20;
  }

  return { minX, maxX };
}

/* ─────────────────────── PLAY GAME ─────────────────────── */
function PlayGame() {
  const { sessionId } = useParams();
  const { doctor } = useLocalDoctor();
  const navigate = useNavigate();

  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const rafRef = useRef(0);
  const keysRef = useRef({});

  // React state – only updated for real UI events, never per-frame
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  const [modal, setModal] = useState(null);
  const [finished, setFinished] = useState(false);
  const [freeText, setFreeText] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [resyncMsg, setResyncMsg] = useState(false);

  // HUD is written directly to DOM refs – zero React re-renders per frame
  const hudStarsRef = useRef(null);
  const hudScoreRef = useRef(null);
  const hudTimeRef = useRef(null);

  // All mutable game state lives here – never causes re-renders
  const stateRef = useRef({
    player: {
      x: 100,
      y: WORLD.groundY - 32,
      vx: 0,
      vy: 0,
      onGround: false,
      facing: 1,
      lastSafeX: 100,
      lastSafeY: WORLD.groundY - 32,
      visible: true,
    },
    cameraX: 0,
    lastFrame: performance.now(),
    answers: [],
    triggerCooldown: false,
    prevX: 100,
    telemetry: {
      jumps: 0,
      hesitation_ms: 0,
      interactions: [],
      total_distance: 0,
      falls: 0,
      start_time: Date.now(),
    },
    finished: false,
    apiFinished: false,
    flagSliding: false,

    flagY: WORLD.groundY - 160,
    timeCounter: 386,
    lastTimeTick: Date.now(),
    starsCount: 0,
    score: 0,
  });

  // Modal ref so the game loop can read it without closure staleness
  const modalRef = useRef(null);
  const stageNodesRef = useRef([]); // populated after session load

  /* ── BOOT PROGRESS ── */
  useEffect(() => {
    if (!loading) return;
    const iv = setInterval(() => {
      setBootProgress((p) => {
        if (p >= 100) {
          clearInterval(iv);
          return 100;
        }
        return p + 5;
      });
    }, 100);
    return () => clearInterval(iv);
  }, [loading]);

  /* ── KEEP modalRef in sync ── */
  useEffect(() => {
    modalRef.current = modal;
  }, [modal]);

  /* ── SESSION LOAD + WORLD/NPC SETUP ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.getSession(sessionId);
        if (cancelled) return;
        setSessionData(data);

        if (data.case?.story?.stages) {
          const stages = data.case.story.stages;
          const count = stages.length;
          const colors = [
            "#3498db",
            "#2ecc71",
            "#9b59b6",
            "#e67e22",
            "#f1c40f",
            "#e91e63",
          ];

          // Spread NPCs across the walkable ground (before first water pit starts)
          // Safe ground zone: 200 → 2050  (before water at 2200)
          const SAFE_START = 250;
          const SAFE_END = 2050;
          const step = Math.max(
            200,
            (SAFE_END - SAFE_START) / Math.max(count, 1),
          );

          stageNodesRef.current = stages.map((s, i) => {
            let baseX = SAFE_START + i * step + 100;

            // Push baseX off any pipe
            for (const pipe of WORLD.pipes) {
              if (baseX + 24 > pipe.x - 10 && baseX - 24 < pipe.x + 74) {
                baseX = pipe.x + 74 + 30;
              }
            }

            // Push baseX off any water pit (shouldn't be in range, but safety check)
            for (const pit of WORLD.waterPits) {
              if (baseX + 24 > pit.x && baseX - 24 < pit.x + pit.w) {
                baseX = pit.x + pit.w + 40;
              }
            }

            const { minX, maxX } = computeNpcPatrolBounds(baseX);

            return {
              id: s.id,
              stage: s,
              x: baseX, // world origin (never changes)
              patrolOffset: 0, // current offset from origin
              patrolDir: 1,
              patrolMin: minX - baseX, // relative min
              patrolMax: maxX - baseX, // relative max
              color: colors[i % colors.length],
            };
          });
        }
      } catch (e) {
        console.error("Session load error:", e);
      } finally {
        if (!cancelled) setTimeout(() => setLoading(false), 2000);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  /* ── KEY LISTENERS (once only) ── */
  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const up = (e) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  /* ── CHOICE HANDLER ── */
  const chooseOption = useCallback((choice) => {
    if (!modalRef.current || !choice.text.trim()) return;
    const m = modalRef.current;
    const answer = {
      stage_id: m.stage.id,
      choice_id: choice.id || "other",
      choice_text: choice.text,
      response_ms: Math.round(performance.now() - m.openedAt),
      free_text: choice.text,
      updated_at: new Date().toISOString(),
    };

    stateRef.current.answers.push(answer);
    stateRef.current.telemetry.interactions.push(answer);
    stateRef.current.starsCount = stateRef.current.answers.length;

    // Update HUD star count directly (no setState)
    if (hudStarsRef.current) {
      hudStarsRef.current.innerText = String(
        stateRef.current.starsCount,
      ).padStart(3, "0");
    }

    setIsClosing(true);
    setTimeout(() => {
      setModal(null);
      setIsClosing(false);
      setFreeText("");
      setSelectedOptionId(null);
      stateRef.current.triggerCooldown = true;
      stateRef.current.player.vy = -600;
      stateRef.current.player.vx = 180;
      setTimeout(() => {
        stateRef.current.triggerCooldown = false;
      }, 1500);
    }, 900);
  }, []);

  /* ── MAIN GAME LOOP ── */
  useEffect(() => {
    if (!sessionData || loading) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Cancel any pre-existing loop
    cancelAnimationFrame(rafRef.current);

    const W = 896,
      H = 504;
    const s = stateRef.current;
    s.flagY = WORLD.groundY - 160;

    /* ── helpers ── */
    const isInWater = (cx) =>
      WORLD.waterPits.some((p) => cx + 10 > p.x && cx - 10 < p.x + p.w);

    const isOnSolidGroundAhead = (nextX) => {
      // Returns false if nextX would land in water or hit pipe side
      if (isInWater(nextX)) return false;
      for (const pipe of WORLD.pipes) {
        if (nextX + 16 > pipe.x - 4 && nextX - 16 < pipe.x + 68) return false;
      }
      return true;
    };

    /* ── draw helpers ── */
    const drawCharacter = (x, y, bodyColor, detailColor, isNPC, now) => {
      ctx.save();
      ctx.translate(x, y);
      if (!isNPC && s.player.facing === -1) ctx.scale(-1, 1);

      const bob = isNPC ? Math.sin(now * 0.004) * 2 : 0;
      const swing =
        Math.abs(s.player.vx) > 5 || isNPC ? Math.cos(now * 0.008) * 5 : 0;

      ctx.translate(0, bob);

      // Legs
      ctx.fillStyle = "#222";
      ctx.fillRect(-7 + swing, 22, 5, 10);
      ctx.fillRect(2 - swing, 22, 5, 10);

      // Body
      ctx.fillStyle = bodyColor;
      ctx.fillRect(-10, 4, 20, 18);

      // Arms
      ctx.fillRect(-14, 8 - swing, 4, 10);
      ctx.fillRect(10, 8 + swing, 4, 10);

      // Head
      ctx.fillStyle = "#ffdbac";
      ctx.fillRect(-8, -12, 16, 14);

      // Hat
      ctx.fillStyle = detailColor;
      ctx.fillRect(-10, -16, 20, 5);
      ctx.fillRect(-4, -20, 12, 5);

      // Eye
      ctx.fillStyle = "#000";
      ctx.fillRect(3, -8, 3, 3);

      ctx.restore();
    };

    /* ── RENDER ── */
    const render = (now) => {
      ctx.clearRect(0, 0, W, H);

      // Condition-based background mapping
      const bgType = sessionData?.case?.story?.stages?.[0]?.background || "void_blue";
      const bgMap = {
        void_grey: { sky: ["#4a4a4a", "#2c2c2c"], ground: "#3d3d3d", grass: "#2f2f2f" },
        void_red: { sky: ["#801a1a", "#4d0f0f"], ground: "#5c1313", grass: "#400d0d" },
        void_blue: { sky: ["#5dade2", "#2e86c1"], ground: "#c8874a", grass: "#5d8a3c" },
        void_purple: { sky: ["#6c3483", "#4a235a"], ground: "#512e5f", grass: "#3b1e4a" },
        void_dusk: { sky: ["#2c3e50", "#1a252f"], ground: "#1f2a36", grass: "#141c24" },
        void_neutral: { sky: ["#7f8c8d", "#34495e"], ground: "#5d6d7e", grass: "#2c3e50" },
        void_storm: { sky: ["#212f3d", "#17202a"], ground: "#1c2833", grass: "#1b2631" },
        void_ash: { sky: ["#566573", "#2c3e50"], ground: "#34495e", grass: "#212f3d" },
        void_shadow: { sky: ["#17202a", "#000000"], ground: "#1c2833", grass: "#000000" },
        void_bluegrey: { sky: ["#2e4053", "#1b2631"], ground: "#283747", grass: "#17202a" },
        void_silver: { sky: ["#bdc3c7", "#7f8c8d"], ground: "#95a5a6", grass: "#707b7c" },
        void_fog: { sky: ["#d5d8dc", "#abb2b9"], ground: "#aeb6bf", grass: "#808b96" },
        void_teal: { sky: ["#138d75", "#0b5345"], ground: "#117864", grass: "#0e6251" },
        void_white: { sky: ["#f4f6f7", "#d5dbdb"], ground: "#ebedef", grass: "#bdc3c7" },
        void_deep: { sky: ["#1a252f", "#000000"], ground: "#1a252f", grass: "#000000" },
        void_green: { sky: ["#1d8348", "#145a32"], ground: "#196f3d", grass: "#117a65" },
      };
      
      const theme = bgMap[bgType] || bgMap.void_blue;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, theme.sky[0]);
      sky.addColorStop(1, theme.sky[1]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(-s.cameraX, 0);

      const cv = s.cameraX;
      const inV = (ox, ow = 80) => ox + ow > cv && ox - ow < cv + W;

      /* Clouds */
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      if (bgType !== "void_shadow" && bgType !== "void_deep") {
        for (let i = 0; i < 10; i++) {
          const cx = i * 500 + 80 - cv * 0.15;
          const adjustedCx = (((cx % (W + 200)) + W + 200) % (W + 200)) - 100;
          ctx.beginPath();
          ctx.arc(adjustedCx, 85, 25, 0, Math.PI * 2);
          ctx.arc(adjustedCx + 35, 75, 32, 0, Math.PI * 2);
          ctx.arc(adjustedCx + 70, 85, 25, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* Hills */
      ctx.fillStyle = theme.grass;
      for (let i = 0; i < 6; i++) {
        const hx = i * 700 + 50;
        if (!inV(hx, 350)) continue;
        ctx.beginPath();
        ctx.arc(hx + 250, WORLD.groundY + 20, 180, Math.PI, 0);
        ctx.fill();
      }

      /* Ground tiles */
      const tileStart = Math.max(0, Math.floor(cv / 32) * 32);
      const tileEnd = Math.min(WORLD.width, tileStart + W + 64);

      for (let x = tileStart; x < tileEnd; x += 32) {
        const inPit = WORLD.waterPits.some((p) => x >= p.x && x < p.x + p.w);
        if (inPit) {
          // Water
          const wave = Math.sin(now * 0.003 + x * 0.05) * 3;
          ctx.fillStyle = bgType === "void_red" ? "#c0392b" : "#2471a3";
          ctx.fillRect(x, WORLD.groundY + wave, 32, H - WORLD.groundY);
          ctx.fillStyle = "rgba(255,255,255,0.2)";
          ctx.fillRect(x, WORLD.groundY + wave, 32, 8);
        } else {
          // Dirt
          ctx.fillStyle = theme.ground;
          ctx.fillRect(x, WORLD.groundY, 32, H - WORLD.groundY);
          // Top grass row
          ctx.fillStyle = theme.grass;
          ctx.fillRect(x, WORLD.groundY, 32, 8);
          // Brick lines
          ctx.strokeStyle = "rgba(0,0,0,0.1)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x, WORLD.groundY + 8, 32, 16);
          ctx.strokeRect(x, WORLD.groundY + 24, 32, 16);
        }
      }

      /* Pipes – solid obstacle, clear green visuals */
      WORLD.pipes.forEach((p) => {
        if (!inV(p.x, 80)) return;
        const pTop = WORLD.groundY - p.h;
        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.15)";
        ctx.fillRect(p.x + 4, pTop + 4, 64, p.h);
        // Body
        ctx.fillStyle = "#1e8449";
        ctx.fillRect(p.x, pTop, 64, p.h);
        // Highlight stripe
        ctx.fillStyle = "#27ae60";
        ctx.fillRect(p.x + 6, pTop, 14, p.h);
        // Cap
        ctx.fillStyle = "#196f3d";
        ctx.fillRect(p.x - 5, pTop, 74, 22);
        ctx.fillStyle = "#239b56";
        ctx.fillRect(p.x - 5, pTop, 74, 8);
        // Outline
        ctx.strokeStyle = "#145a32";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, pTop, 64, p.h);
        ctx.strokeRect(p.x - 5, pTop, 74, 22);
      });

      /* Bridge platforms */
      WORLD.platforms.forEach((p) => {
        if (!inV(p.x, p.w)) return;
        // Planks
        ctx.fillStyle = "#a0714f";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        for (let bx = p.x; bx < p.x + p.w; bx += 20) {
          ctx.fillStyle = bx % 40 === 0 ? "#8B5E3C" : "#C49A6C";
          ctx.fillRect(bx, p.y, 20, p.h);
        }
        ctx.strokeStyle = "#5c3317";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        // Ropes
        ctx.strokeStyle = "#6b3a1f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 20);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x + p.w, p.y - 20);
        ctx.lineTo(p.x + p.w, p.y);
        ctx.stroke();
      });

      /* Stairs */
      WORLD.stairs.forEach((st) => {
        if (!inV(st.x, st.w)) return;
        ctx.fillStyle = "#c8874a";
        ctx.fillRect(st.x, st.y, st.w, st.h);
        ctx.strokeStyle = "#a06030";
        ctx.lineWidth = 1;
        ctx.strokeRect(st.x, st.y, st.w, st.h);
      });

      /* Flagpole */
      ctx.fillStyle = "#bdc3c7";
      ctx.fillRect(WORLD.flagpoleX - 3, WORLD.groundY - 250, 6, 250);
      ctx.fillStyle = "#e74c3c";
      ctx.fillRect(WORLD.flagpoleX - 30, s.flagY, 30, 22);
      ctx.fillStyle = "#c0392b";
      ctx.fillRect(WORLD.flagpoleX - 30, s.flagY, 30, 8);

      /* Castle */
      const cx2 = WORLD.castleX;
      ctx.fillStyle = "#7f8c8d";
      ctx.fillRect(cx2, WORLD.groundY - 170, 170, 170);
      ctx.fillStyle = "#95a5a6";
      // Battlements
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(cx2 + i * 42, WORLD.groundY - 195, 28, 30);
      }
      // Door
      ctx.fillStyle = "#2c3e50";
      ctx.fillRect(cx2 + 60, WORLD.groundY - 70, 50, 70);
      // Windows
      ctx.fillStyle = "#2c3e50";
      ctx.fillRect(cx2 + 20, WORLD.groundY - 130, 30, 30);
      ctx.fillRect(cx2 + 120, WORLD.groundY - 130, 30, 30);

      /* NPCs */
      stageNodesRef.current.forEach((n) => {
        const alreadyDone = s.answers.some((a) => a.stage_id === n.stage.id);
        const isActive = modalRef.current?.node?.id === n.id;

        if (!isActive && !s.finished) {
          /* Patrol step with solid-ground check */
          const PATROL_SPEED = 38;
          const nextOffset =
            n.patrolOffset + n.patrolDir * PATROL_SPEED * (1 / 60);
          const nextWorldX = n.x + nextOffset;

          // Check bounds + ground safety before committing
          if (
            nextOffset < n.patrolMin ||
            nextOffset > n.patrolMax ||
            !isOnSolidGroundAhead(nextWorldX)
          ) {
            n.patrolDir *= -1;
          } else {
            n.patrolOffset = nextOffset;
          }
        }

        const npcWorldX = n.x + n.patrolOffset;
        if (!inV(npcWorldX, 60)) return;

        // Proximity glow
        const dist = Math.abs(npcWorldX - s.player.x);
        if (dist < 90 && !alreadyDone) {
          ctx.save();
          ctx.shadowBlur = 22;
          ctx.shadowColor = "#fff";
          drawCharacter(
            npcWorldX,
            WORLD.groundY - 32,
            n.color,
            "#333",
            true,
            now,
          );
          ctx.restore();
        } else {
          drawCharacter(
            npcWorldX,
            WORLD.groundY - 32,
            n.color,
            "#333",
            true,
            now,
          );
        }

        // Star bubble above NPC
        if (!alreadyDone) {
          const starBob = Math.sin(now * 0.004) * 8;
          const starPulse = 0.9 + Math.sin(now * 0.006) * 0.1;

          ctx.save();
          ctx.translate(npcWorldX, WORLD.groundY - 80 + starBob);
          ctx.scale(starPulse, starPulse);

          // Soft Golden Aura
          ctx.shadowBlur = 20;
          ctx.shadowColor = "#f1c40f";

          // Star Shape
          ctx.fillStyle = "#f1c40f";
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 12 : 6;
            const angle = (i * Math.PI) / 5 - Math.PI / 2;
            ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          }
          ctx.closePath();
          ctx.fill();

          // Bright Shine Center
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 5 : 2;
            const angle = (i * Math.PI) / 5 - Math.PI / 2;
            ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          }
          ctx.closePath();
          ctx.fill();

          ctx.restore();

          ctx.fillStyle = "#f1c40f";
          ctx.font = "bold 10px Arial";
          ctx.fillText("TALK", npcWorldX - 14, WORLD.groundY - 56 + starBob);
        }
      });

      /* Player */
      if (s.player.visible !== false) {
        drawCharacter(s.player.x, s.player.y, "#e74c3c", "#922b21", false, now);
      }

      ctx.restore(); // un-translate camera
    };

    /* ── PHYSICS UPDATE ── */
    const update = (dt, now) => {
      if (s.finished || modalRef.current) return;

      const p = s.player;

      /* Input */
      const left = !!(keysRef.current["a"] || keysRef.current["arrowleft"]);
      const right = !!(keysRef.current["d"] || keysRef.current["arrowright"]);
      const jump = !!(
        keysRef.current["w"] ||
        keysRef.current["arrowup"] ||
        keysRef.current[" "]
      );

      if (left) {
        p.vx = -220;
        p.facing = -1;
      } else if (right) {
        p.vx = 220;
        p.facing = 1;
      } else {
        p.vx *= 0.75;
      }

      if (jump && p.onGround) {
        p.vy = -820;
        p.onGround = false;
        s.telemetry.jumps++;
      }

      /* Gravity */
      p.vy += 2000 * dt;
      p.vy = Math.max(-900, Math.min(p.vy, 900));

      /* Integrate position */
      const nextX = p.x + p.vx * dt;
      const nextY = p.y + p.vy * dt;

      p.x = nextX;
      p.y = nextY;

      /* ── Ground + water collision ── */
      p.onGround = false;

      if (p.y + 32 >= WORLD.groundY) {
        const inPit = isInWater(p.x);
        if (inPit) {
          // Fell into water – respawn at last safe position
          if (p.y > H + 60) {
            p.x = p.lastSafeX;
            p.y = p.lastSafeY - 10;
            p.vx = 0;
            p.vy = 0;
            s.telemetry.falls++;
            setResyncMsg(true);
            setTimeout(() => setResyncMsg(false), 1400);
          }
        } else {
          p.y = WORLD.groundY - 32;
          p.vy = 0;
          p.onGround = true;
          p.lastSafeX = p.x;
          p.lastSafeY = p.y;
        }
      }

      /* ── Solid object collision (platforms, pipes, stairs) ── */
      for (const obj of WORLD.collisionList) {
        // Skip objects far from player
        if (Math.abs(obj.x + obj.w / 2 - p.x) > 220) continue;

        const pLeft = p.x - 14;
        const pRight = p.x + 14;
        const pTop = p.y;
        const pBottom = p.y + 32;

        const oLeft = obj.x;
        const oRight = obj.x + obj.w;
        const oTop = obj.y;
        const oBottom = obj.y + obj.h;

        const overlapX = pRight > oLeft && pLeft < oRight;
        const overlapY = pBottom > oTop && pTop < oBottom;

        if (!overlapX || !overlapY) continue;

        // Compute overlap depths
        const overlapFromBottom = pBottom - oTop;
        const overlapFromTop = oBottom - pTop;
        const overlapFromRight = pRight - oLeft;
        const overlapFromLeft = oRight - pLeft;

        const minOverlap = Math.min(
          overlapFromBottom,
          overlapFromTop,
          overlapFromRight,
          overlapFromLeft,
        );

        if (minOverlap === overlapFromBottom && p.vy >= 0) {
          // Land on top
          p.y = oTop - 32;
          p.vy = 0;
          p.onGround = true;
          p.lastSafeX = p.x;
          p.lastSafeY = p.y;
        } else if (minOverlap === overlapFromTop && p.vy < 0) {
          // Hit ceiling
          p.y = oBottom;
          p.vy = 0;
        } else if (minOverlap === overlapFromRight && p.vx > 0) {
          // Hit left wall of object (player moving right)
          p.x = oLeft - 14;
          p.vx = 0;
        } else if (minOverlap === overlapFromLeft && p.vx < 0) {
          // Hit right wall of object (player moving left)
          p.x = oRight + 14;
          p.vx = 0;
        }
      }

      /* World bounds */
      p.x = Math.max(16, Math.min(WORLD.width - 16, p.x));

      /* Telemetry */
      const moved = Math.abs(p.x - s.prevX);
      s.telemetry.total_distance += moved;
      s.prevX = p.x;

      /* Update score HUD directly */
      s.score = Math.round(s.telemetry.total_distance / 10);
      if (hudScoreRef.current) {
        hudScoreRef.current.innerText = String(s.score).padStart(6, "0");
      }

      /* ── NPC proximity trigger ── */
      if (!s.triggerCooldown) {
        for (const n of stageNodesRef.current) {
          if (s.answers.some((a) => a.stage_id === n.stage.id)) continue;
          const npcWorldX = n.x + n.patrolOffset;
          if (Math.abs(npcWorldX - p.x) < 58) {
            setModal({ node: n, stage: n.stage, openedAt: performance.now() });
            s.triggerCooldown = true;
            setTimeout(() => {
              s.triggerCooldown = false;
            }, 400);
            break;
          }
        }
      }

      /* ── Flag / finish trigger ── */
      if (!s.finished && p.x >= WORLD.flagpoleX - 12) {
        s.finished = true;
        s.flagSliding = true;
      }
    };

        /* ── FLAG SLIDE ── */
        const updateFlag = (dt) => {
          if (!s.flagSliding) return;
          const p = s.player;
          s.flagY = Math.min(WORLD.groundY - 48, s.flagY + 180 * dt);
          if (p.y < WORLD.groundY - 32) {
            p.y = Math.min(WORLD.groundY - 32, p.y + 180 * dt);
          } else {
            // Walk to castle after landing
            if (p.x < WORLD.castleX + 85) {
              p.x += 130 * dt;
              p.vx = 130;
              p.visible = true;
            } else {
              p.vx = 0;
              p.visible = false; // Character enters castle
              
              if (!s.apiFinished) {
                s.apiFinished = true;
                (async () => {
                  console.log("\n>>> [TRACE] GAME COMPLETION TRIGGERED");
                  console.log(">>> [TRACE] FINALIZING SESSION:", sessionId);
                  try {
                   const playTime = Math.round(
                     (Date.now() - s.telemetry.start_time) / 1000,
                   );
                   const res = await api.completeSession(sessionId, {
                     telemetry: { ...s.telemetry, total_play_ms: playTime * 1000 },
                     answers: s.answers,
                     notes: "Mario-style clinical session complete.",
                   });
                   console.log(">>> [TRACE] SESSION FINALIZED SUCCESSFULLY:", res);

                   // Notify other tabs to refresh dashboard
                   syncChannel.postMessage({ type: "SESSION_COMPLETE", sessionId });

                   if (typeof setFinished === "function") {
                     setFinished(true);
                   }
                  } catch (e) {
                   console.error(">>> [TRACE] ERROR: Failed to finalize clinical session:", e);
                   alert(`ERROR: Failed to finalize clinical session. Detail: ${e.message}. Please notify your clinician.`);
                  }

                })();
              }
            }
          }
        };

    /* ── TIMER ── */
    const updateTimer = () => {
      if (s.timeCounter > 0 && !s.finished) {
        const now2 = Date.now();
        if (now2 - s.lastTimeTick >= 1000) {
          s.timeCounter--;
          s.lastTimeTick = now2;
          if (hudTimeRef.current) hudTimeRef.current.innerText = s.timeCounter;
        }
      }
    };

    /* ── CAMERA ── */
    const updateCamera = (dt) => {
      if (finished) return; // Freeze camera
      const target = Math.max(
        0,
        Math.min(WORLD.width - W, s.player.x - W * 0.4),
      );
      s.cameraX += (target - s.cameraX) * Math.min(1, 8 * dt);
    };

    /* ── RAF LOOP ── */
    const loop = (timestamp) => {
      rafRef.current = requestAnimationFrame(loop);

      const dt = Math.min(0.05, (timestamp - s.lastFrame) / 1000);
      s.lastFrame = timestamp;

      update(dt, timestamp);
      updateFlag(dt);
      updateTimer();
      updateCamera(dt);
      render(timestamp);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [sessionData, loading, sessionId]);

  /* ── FINALIZE ── */
  const handleFinalize = () => {
    window.close();
  };

  /* ── LOADING SCREEN ── */
  if (loading) {
    return (
      <div
        style={{
          background: "#000",
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            color: "#fff",
            fontFamily: "'Press Start 2P', monospace",
          }}
        >
          <h2 style={{ fontSize: "18px", marginBottom: "30px" }}>
            GAMETION NEURAL LINK v1.0
          </h2>
          <p style={{ fontSize: "12px", marginBottom: "20px" }}>
            Loading World 1-1...
          </p>
          <div
            style={{
              width: "300px",
              height: "20px",
              border: "2px solid #fff",
              padding: "2px",
              margin: "0 auto",
            }}
          >
            <div
              style={{
                width: `${bootProgress}%`,
                height: "100%",
                background: "#fff",
                transition: "width 0.1s",
              }}
            />
          </div>
          <p style={{ fontSize: "10px", marginTop: "20px", opacity: 0.6 }}>
            Synchronizing session data...
          </p>
        </div>
      </div>
    );
  }

  /* ── GAME UI ── */
  return (
    <div
      className="g-botw-shell"
      style={{
        imageRendering: "pixelated",
        display: "flex",
        flexDirection: "column",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#000",
      }}
    >
      {/* HUD */}
      <div
        style={{
          position: "fixed",
          top: "0",
          left: "0",
          right: "0",
          zIndex: 100,
          padding: "10px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(0,0,0,0.55)",
          fontFamily: "'Press Start 2P', monospace",
          color: "#fff",
          fontSize: "12px",
          textShadow: "2px 2px #000",
          pointerEvents: "none",
        }}
      >
        <div>
          <div style={{ fontSize: "9px", opacity: 0.7, marginBottom: "2px" }}>
            CLINICIAN
          </div>
          <div>{doctor?.surname?.toUpperCase() || "DOCTOR"}</div>
        </div>
        <div style={{ color: "#f1c40f", textAlign: "center" }}>
          <div style={{ fontSize: "9px", opacity: 0.7, marginBottom: "2px" }}>
            STARS
          </div>
          <div>
            * x <span ref={hudStarsRef}>000</span>
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "9px", opacity: 0.7, marginBottom: "2px" }}>
            SCORE
          </div>
          <div>
            <span ref={hudScoreRef}>000000</span>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "9px", opacity: 0.7, marginBottom: "2px" }}>
            TIME
          </div>
          <div>
            <span ref={hudTimeRef}>386</span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={wrapRef}
        style={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          marginTop: "44px",
        }}
      >
        <canvas
          ref={canvasRef}
          width={896}
          height={504}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            imageRendering: "pixelated",
          }}
        />

        {/* Resync message */}
        {resyncMsg && (
          <div
            style={{
              position: "absolute",
              top: "38%",
              left: "50%",
              transform: "translateX(-50%)",
              color: "#fff",
              fontFamily: "'Press Start 2P', monospace",
              fontSize: "16px",
              textShadow: "2px 2px #000",
              background: "rgba(0,0,0,0.6)",
              padding: "10px 20px",
              borderRadius: "4px",
            }}
          >
            RESYNCING...
          </div>
        )}

        {/* Dialogue modal */}
        {modal && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.82)",
              display: "grid",
              placeItems: "center",
              zIndex: 200,
              opacity: isClosing ? 0 : 1,
              transition: "opacity 0.8s ease",
              pointerEvents: isClosing ? "none" : "auto",
            }}
          >
            <div
              style={{
                background: "#000",
                border: "4px solid #fff",
                padding: "30px",
                width: "90%",
                maxWidth: "640px",
                fontFamily: "'Press Start 2P', monospace",
                color: "#fff",
                transform: isClosing ? "translateY(16px)" : "translateY(0)",
                transition: "transform 0.8s ease",
              }}
            >
              <div
                style={{
                  borderBottom: "2px solid #fff",
                  paddingBottom: "12px",
                  marginBottom: "18px",
                  fontSize: "12px",
                  color: "#f1c40f",
                }}
              >
                FRAGMENT RECOVERED
              </div>
              <p
                style={{
                  fontSize: "11px",
                  lineHeight: "1.9",
                  marginBottom: "26px",
                }}
              >
                {modal.stage.checkpoint.narrative}
              </p>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  marginBottom: "26px",
                }}
              >
                {modal.stage.checkpoint.options.map((o) => (
                  <label
                    key={o.id}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "14px",
                      cursor: "pointer",
                      fontSize: "10px",
                      lineHeight: "1.6",
                    }}
                  >
                    <input
                      type="radio"
                      name="mario_choice"
                      disabled={isClosing}
                      checked={selectedOptionId === o.id}
                      onChange={() => {
                        setSelectedOptionId(o.id);
                        setFreeText(o.text);
                      }}
                      style={{ marginTop: "2px", transform: "scale(1.4)" }}
                    />
                    {o.text.toUpperCase()}
                  </label>
                ))}
                <div style={{ marginTop: "8px" }}>
                  <div
                    style={{
                      fontSize: "10px",
                      marginBottom: "8px",
                      opacity: 0.7,
                    }}
                  >
                    OTHER RESPONSE:
                  </div>
                  <textarea
                    disabled={isClosing}
                    value={freeText}
                    onChange={(e) => {
                      setFreeText(e.target.value);
                      setSelectedOptionId(null);
                    }}
                    style={{
                      width: "100%",
                      background: "#111",
                      color: "#fff",
                      border: "2px solid #fff",
                      padding: "10px",
                      fontFamily: "'Press Start 2P', monospace",
                      fontSize: "10px",
                      resize: "vertical",
                      boxSizing: "border-box",
                    }}
                    rows={2}
                  />
                </div>
              </div>
              <button
                style={{
                  width: "100%",
                  padding: "14px",
                  background: freeText.trim() && !isClosing ? "#fff" : "#555",
                  color: freeText.trim() && !isClosing ? "#000" : "#999",
                  border: "none",
                  fontFamily: "'Press Start 2P', monospace",
                  fontSize: "11px",
                  cursor:
                    freeText.trim() && !isClosing ? "pointer" : "not-allowed",
                  letterSpacing: "1px",
                }}
                disabled={!freeText.trim() || isClosing}
                onClick={() => chooseOption({ text: freeText })}
              >
                {isClosing ? "SUBMITTED!" : "SUBMIT ANSWER"}
              </button>
            </div>
          </div>
        )}

        {/* Course clear screen */}
        {finished && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.85)",
              backdropFilter: "blur(5px)",
              WebkitBackdropFilter: "blur(5px)",
              display: "grid",
              placeItems: "center",
              zIndex: 300,
              animation: "fadeIn 1.2s ease-out forwards",
            }}
          >
            <div
              style={{
                textAlign: "center",
                fontFamily: "'Press Start 2P', monospace",
                color: "#fff",
                width: "90%",
                maxWidth: "600px",
              }}
            >
              <h1
                style={{
                  color: "#f1c40f",
                  fontSize: "42px",
                  marginBottom: "12px",
                  textShadow: "0 0 30px rgba(241, 196, 15, 0.7)",
                }}
              >
                THANK YOU
              </h1>
              <h2
                style={{
                  fontSize: "16px",
                  marginBottom: "40px",
                  letterSpacing: "4px",
                  opacity: 0.9,
                }}
              >
                Level Completed
              </h2>

              <p
                style={{
                  fontSize: "10px",
                  marginBottom: "48px",
                  color: "#aaa",
                }}
              >
                The journey has ended.
              </p>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                  fontSize: "11px",
                  marginBottom: "60px",
                  background: "rgba(255,255,255,0.05)",
                  padding: "24px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span>STARS RECOVERED</span>
                  <span style={{ color: "#f1c40f" }}>
                    {stateRef.current.starsCount} /{" "}
                    {stageNodesRef.current.length}
                  </span>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span>FINAL SCORE</span>
                  <span>{String(stateRef.current.score).padStart(6, "0")}</span>
                </div>
              </div>

              <button
                style={{
                  padding: "18px 48px",
                  background: "#fff",
                  color: "#000",
                  border: "none",
                  fontFamily: "'Press Start 2P', monospace",
                  fontSize: "12px",
                  cursor: "pointer",
                  boxShadow: "0 4px 15px rgba(255,255,255,0.3)",
                  transition: "transform 0.2s",
                }}
                onMouseOver={(e) => (e.target.style.transform = "scale(1.05)")}
                onMouseOut={(e) => (e.target.style.transform = "scale(1)")}
                onClick={() => navigate("/welcome")}
              >
                RETURN TO WELCOME SCREEN
              </button>
              <button
                style={{
                  padding: "12px 24px",
                  background: "transparent",
                  color: "#fff",
                  border: "1px solid #fff",
                  fontFamily: "'Press Start 2P', monospace",
                  fontSize: "10px",
                  cursor: "pointer",
                  marginTop: "10px",
                  opacity: 0.6,
                }}
                onClick={() => navigate("/welcome")}
              >
                EXIT
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls hint */}
      <div
        style={{
          position: "fixed",
          bottom: "8px",
          left: "50%",
          transform: "translateX(-50%)",
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "9px",
          color: "rgba(255,255,255,0.45)",
          pointerEvents: "none",
          zIndex: 50,
        }}
      >
        WASD / ARROW KEYS to move and jump
      </div>
    </div>
  );
}

/* ─────────────────────── PATIENT WELCOME ─────────────────────── */
function PatientWelcome() {
  const navigate = useNavigate();
  return (
    <div
      className="g-page"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        background: "radial-gradient(circle at center, #1a1a1a 0%, #000 100%)",
      }}
    >
      <div className="g-particles" aria-hidden="true">
        {[...Array(15)].map((_, i) => (
          <div key={i} className="g-particle" style={{ "--i": i }} />
        ))}
      </div>

      <div style={{ zIndex: 10, padding: "40px" }}>
        <div className="g-logo" style={{ marginBottom: "20px" }}>
          <span
            className="g-logo-name"
            style={{
              fontSize: "64px",
              letterSpacing: "12px",
              textShadow: "0 0 30px rgba(255,255,255,0.2)",
            }}
          >
            GAMETION
          </span>
        </div>

        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "22px",
            color: "var(--blue-pale)",
            marginBottom: "40px",
            letterSpacing: "2px",
            opacity: 0.8,
          }}
        >
          Interactive Psychological Narrative Experience
        </h2>

        <div style={{ marginBottom: "60px" }}>
          <p
            style={{
              color: "#fff",
              fontSize: "18px",
              marginBottom: "10px",
              fontWeight: 600,
            }}
          >
            Session Complete
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Thank you for participating.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            alignItems: "center",
          }}
        >
          <button
            className="g-btn-primary"
            style={{ width: "280px", padding: "16px" }}
            onClick={() =>
              alert(
                "Please use the link provided by your clinician to start a new session.",
              )
            }
          >
            START NEW SESSION
          </button>
          <button
            className="g-btn-ghost"
            style={{ width: "280px", padding: "16px" }}
            onClick={() => navigate("/welcome")}
          >
            EXIT
          </button>
          <button
            className="g-btn-ghost"
            style={{
              width: "280px",
              padding: "12px",
              fontSize: "11px",
              opacity: 0.6,
            }}
            onClick={() => navigate("/welcome")}
          >
            RETURN TO WELCOME SCREEN
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────── APP ROUTER ─────────────────────── */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/welcome" element={<PatientWelcome />} />
      <Route path="/home" element={<PatientWelcome />} />
      <Route path="/doctor/case/:caseId" element={<DoctorCase />} />
      <Route path="/play/:sessionId" element={<PlayGame />} />
    </Routes>
  );
}
