<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GAMETION — AI-Powered Behavioral Analysis Platform</title>
  <style>
    :root {
      --bg: #070b16;
      --bg2: #0b1224;
      --card: rgba(15, 23, 42, 0.82);
      --card2: rgba(8, 15, 31, 0.9);
      --line: rgba(148, 163, 184, 0.14);
      --text: #e5eefc;
      --muted: #9fb0cc;
      --accent: #6ee7ff;
      --accent2: #9b8cff;
      --good: #7ef29d;
      --warn: #ffd166;
      --shadow: 0 20px 80px rgba(0,0,0,0.45);
      --radius: 22px;
      --radius2: 16px;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      --sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: var(--sans);
      color: var(--text);
      background:
        radial-gradient(circle at top left, rgba(110,231,255,0.10), transparent 32%),
        radial-gradient(circle at top right, rgba(155,140,255,0.12), transparent 30%),
        linear-gradient(180deg, var(--bg), var(--bg2));
      min-height: 100vh;
    }

    a { color: inherit; text-decoration: none; }
    .wrap {
      width: min(1180px, calc(100% - 32px));
      margin: 0 auto;
      padding: 28px 0 72px;
    }

    .hero {
      position: relative;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: 28px;
      background: linear-gradient(145deg, rgba(13, 18, 35, 0.92), rgba(6, 10, 22, 0.96));
      box-shadow: var(--shadow);
      padding: 38px;
      margin-top: 20px;
    }

    .hero::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 15% 20%, rgba(110,231,255,0.18), transparent 25%),
        radial-gradient(circle at 85% 10%, rgba(155,140,255,0.18), transparent 22%),
        radial-gradient(circle at 70% 90%, rgba(126,242,157,0.10), transparent 18%);
      pointer-events: none;
    }

    .badge-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      position: relative;
      z-index: 1;
      margin-bottom: 20px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: rgba(255,255,255,0.04);
      font-size: 13px;
      color: var(--muted);
      backdrop-filter: blur(14px);
    }

    .title {
      position: relative;
      z-index: 1;
      margin: 0;
      font-size: clamp(42px, 7vw, 72px);
      line-height: 0.95;
      letter-spacing: -0.04em;
    }

    .title span {
      background: linear-gradient(90deg, #ffffff, var(--accent), var(--accent2));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    .subtitle {
      position: relative;
      z-index: 1;
      margin: 18px 0 0;
      max-width: 840px;
      font-size: 18px;
      line-height: 1.75;
      color: var(--muted);
    }

    .hero-grid {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-top: 28px;
    }

    .stat {
      border: 1px solid var(--line);
      border-radius: 18px;
      background: rgba(255,255,255,0.04);
      padding: 18px;
    }

    .stat strong {
      display: block;
      font-size: 24px;
      margin-bottom: 6px;
      color: #fff;
    }

    .stat span {
      color: var(--muted);
      font-size: 13px;
      line-height: 1.5;
    }

    .section {
      margin-top: 24px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--card);
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .section-header {
      padding: 22px 24px;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(180deg, rgba(255,255,255,0.05), transparent);
    }

    .section-header h2 {
      margin: 0;
      font-size: 20px;
      letter-spacing: -0.02em;
    }

    .section-header p {
      margin: 10px 0 0;
      color: var(--muted);
      line-height: 1.7;
    }

    .section-body {
      padding: 24px;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }

    .card {
      background: var(--card2);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 18px;
    }

    .card h3 {
      margin: 0 0 10px;
      font-size: 16px;
    }

    .card p, .card li, .card td {
      color: var(--muted);
      line-height: 1.7;
      font-size: 14px;
    }

    .pill-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding: 0;
      margin: 0;
      list-style: none;
    }

    .pill-list li {
      padding: 8px 12px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: rgba(255,255,255,0.04);
      font-size: 13px;
      color: var(--text);
    }

    pre, code {
      font-family: var(--mono);
    }

    .codebox {
      margin: 0;
      padding: 18px;
      border-radius: 16px;
      background: #060913;
      color: #d9e7ff;
      overflow-x: auto;
      border: 1px solid rgba(148,163,184,0.16);
      font-size: 13px;
      line-height: 1.75;
    }

    .steps {
      counter-reset: step;
      display: grid;
      gap: 14px;
    }

    .step {
      position: relative;
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 18px 18px 18px 58px;
      background: rgba(255,255,255,0.04);
    }

    .step::before {
      counter-increment: step;
      content: counter(step);
      position: absolute;
      left: 18px;
      top: 18px;
      width: 26px;
      height: 26px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      font-size: 13px;
      font-weight: 700;
      color: #04111f;
      background: linear-gradient(135deg, var(--accent), var(--accent2));
    }

    table {
      width: 100%;
      border-collapse: collapse;
      overflow: hidden;
      border-radius: 16px;
      border: 1px solid var(--line);
    }

    th, td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid rgba(148,163,184,0.10);
      vertical-align: top;
    }

    th {
      background: rgba(255,255,255,0.05);
      color: #fff;
      font-size: 14px;
    }

    td {
      color: var(--muted);
      font-size: 14px;
    }

    .callout {
      border-left: 4px solid var(--accent);
      background: rgba(110,231,255,0.08);
      padding: 16px 18px;
      border-radius: 16px;
      color: var(--text);
      line-height: 1.8;
    }

    .footer {
      margin-top: 24px;
      padding: 22px;
      text-align: center;
      color: var(--muted);
      font-size: 14px;
    }

    .accent {
      color: var(--accent);
    }

    @media (max-width: 980px) {
      .hero-grid, .grid-3, .grid-2 { grid-template-columns: 1fr 1fr; }
    }

    @media (max-width: 720px) {
      .wrap { width: min(100% - 20px, 100%); }
      .hero, .section-body, .section-header { padding-left: 18px; padding-right: 18px; }
      .hero-grid, .grid-3, .grid-2 { grid-template-columns: 1fr; }
      .title { font-size: 40px; }
      .subtitle { font-size: 16px; }
    }
  </style>
</head>
<body>
  <div class="wrap">

    <section class="hero">
      <div class="badge-row">
        <div class="badge">🎮 Game-Based Behavioral Analysis</div>
        <div class="badge">🧠 AI Narrative Engine</div>
        <div class="badge">🩺 Clinician Decision Support</div>
        <div class="badge">⚡ FastAPI + React + Python</div>
      </div>

      <h1 class="title"><span>GAMETION</span></h1>
      <p class="subtitle">
        Gametion is an AI-powered behavioral analysis and screening platform where doctors create
        immersive game sessions for patients, and the system observes gameplay decisions, hesitation,
        movement patterns, and interaction behavior to generate professional clinician-style reports.
      </p>

      <div class="hero-grid">
        <div class="stat">
          <strong>Doctor-In-The-Loop</strong>
          <span>Clinicians create cases, validate stories, and review report output.</span>
        </div>
        <div class="stat">
          <strong>Game-Based Telemetry</strong>
          <span>Tracks movement, interaction, hesitation, and decision behavior.</span>
        </div>
        <div class="stat">
          <strong>Dynamic Story Generation</strong>
          <span>Generates condition-based worlds for depression, anxiety, anger, and more.</span>
        </div>
        <div class="stat">
          <strong>Professional Reporting</strong>
          <span>Produces structured AI and doctor-editable behavioral analysis reports.</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Project Overview</h2>
        <p>
          Gametion transforms gameplay into a behavioral observation experience for clinicians.
          Instead of static questionnaires, the system uses narrative-driven play to capture implicit
          decision patterns and generate actionable non-diagnostic insights.
        </p>
      </div>
      <div class="section-body grid-2">
        <div class="card">
          <h3>What it does</h3>
          <p>
            Doctors add patients, create a case, generate a story-based game session, and share a session
            link with the patient. The patient plays through the environment, and the system collects
            behavioral telemetry for analysis.
          </p>
        </div>
        <div class="card">
          <h3>Why it matters</h3>
          <p>
            Many behavioral assessments rely on self-reporting. Gametion captures real interaction behavior
            in a more natural, less direct way, giving clinicians another layer of observational context.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Core Features</h2>
        <p>These are the main product capabilities visible in the current system.</p>
      </div>
      <div class="section-body">
        <ul class="pill-list">
          <li>Doctor authentication</li>
          <li>Patient registration</li>
          <li>Case creation</li>
          <li>Dynamic story generation</li>
          <li>Story validation workflow</li>
          <li>Generate play link</li>
          <li>Launch patient session</li>
          <li>Gameplay telemetry collection</li>
          <li>AI behavioral analysis</li>
          <li>Clinician report generation</li>
          <li>Editable doctor report layer</li>
          <li>Secure patient/doctor separation</li>
        </ul>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>How the System Works</h2>
        <p>A simple end-to-end flow from doctor input to patient session and report generation.</p>
      </div>
      <div class="section-body steps">
        <div class="step">
          <strong>Doctor registers and logs in</strong><br />
          Clinician profile is created and stored for secure dashboard access.
        </div>
        <div class="step">
          <strong>Patient is added</strong><br />
          Patient details, concern, symptoms, diagnosis notes, and related clinical context are entered.
        </div>
        <div class="step">
          <strong>Case is created</strong><br />
          The doctor selects a tone and signs, and the AI story engine generates a unique case story.
        </div>
        <div class="step">
          <strong>Story is validated and session link is generated</strong><br />
          The doctor reviews the generated story, creates the play link, and launches the session.
        </div>
        <div class="step">
          <strong>Patient plays the game</strong><br />
          The game captures movement, interaction, hesitation, and choice behavior as telemetry.
        </div>
        <div class="step">
          <strong>Reports are produced</strong><br />
          The backend analyzes session telemetry and generates structured clinician-style reports.
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Technology Stack</h2>
        <p>The project uses a modern full-stack architecture for interactive clinical gameplay.</p>
      </div>
      <div class="section-body grid-3">
        <div class="card">
          <h3>Frontend</h3>
          <p>React, Vite, browser-based gameplay UI, and custom clinical dashboard styling.</p>
        </div>
        <div class="card">
          <h3>Backend</h3>
          <p>FastAPI with Python services for cases, sessions, story generation, and analysis.</p>
        </div>
        <div class="card">
          <h3>Storage</h3>
          <p>JSON-based persistence for patients, cases, sessions, reports, and analytics.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Report System</h2>
        <p>
          The reporting engine maps gameplay behavior into professional clinician-style language.
          It is observational, not diagnostic.
        </p>
      </div>
      <div class="section-body grid-2">
        <div class="card">
          <h3>System Generated Report</h3>
          <p>
            Immutable AI-generated report preserved as the original baseline. It captures behavioral
            observations, emotional patterns, cognitive notes, confidence indicators, and clinical
            attention areas.
          </p>
        </div>
        <div class="card">
          <h3>Doctor Edited Report</h3>
          <p>
            The clinician can review, annotate, edit, download, and manage a separate doctor report
            while preserving the original AI output for history and audit purposes.
          </p>
        </div>
      </div>
      <div style="height: 16px;"></div>
      <div class="callout">
        <strong>Important:</strong> Reports are intended strictly for behavioral observation and clinical
        decision support. They do not represent a diagnosis.
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Condition-Based Story Engine</h2>
        <p>
          Gametion dynamically changes the game world depending on the patient’s concern and symptoms.
        </p>
      </div>
      <div class="section-body grid-2">
        <div class="card">
          <h3>Examples of condition worlds</h3>
          <p>
            Depression, anxiety, anger issues, trauma, loneliness, social anxiety, burnout,
            memory confusion, emotional withdrawal, and more can each drive different story tone,
            pacing, dialogue, and symbolic environments.
          </p>
        </div>
        <div class="card">
          <h3>Why this is powerful</h3>
          <p>
            The story is not just decorative. It becomes the assessment medium, allowing the doctor to
            observe how the patient responds to pressure, uncertainty, social interaction, and choice.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Installation & Running Guide</h2>
        <p>Use the following commands to run the project locally.</p>
      </div>
      <div class="section-body grid-2">
        <div class="card">
          <h3>Backend</h3>
          <pre class="codebox">cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000</pre>
        </div>
        <div class="card">
          <h3>Frontend</h3>
          <pre class="codebox">cd frontend
npm install
npm run dev</pre>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Demo Walkthrough</h2>
        <p>A simple demonstration flow for doctors and patients.</p>
      </div>
      <div class="section-body">
        <div class="steps">
          <div class="step">Doctor logs in to the dashboard.</div>
          <div class="step">Doctor adds or selects a patient.</div>
          <div class="step">Doctor creates a case and validates the story.</div>
          <div class="step">Generate play link and launch the session.</div>
          <div class="step">Patient plays the narrative game and interacts with NPCs.</div>
          <div class="step">Session finalizes and the behavioral report appears in the dashboard.</div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Future Scope</h2>
        <p>Ideas for extending the project further.</p>
      </div>
      <div class="section-body grid-3">
        <div class="card"><h3>Longitudinal analysis</h3><p>Track behavior across multiple sessions for the same patient.</p></div>
        <div class="card"><h3>Advanced analytics</h3><p>Introduce richer response timing and movement trend reporting.</p></div>
        <div class="card"><h3>Clinician collaboration</h3><p>Allow multiple doctors to annotate or review the same case.</p></div>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Disclaimer</h2>
      </div>
      <div class="section-body">
        <div class="callout">
          Gametion is a behavioral and decision-support platform. It is designed to assist clinicians
          with observational analysis and should not be treated as a diagnostic medical device.
        </div>
      </div>
    </section>

    <div class="footer">
      Built for the Gametion behavioral-game clinical workflow.
    </div>
  </div>
</body>
</html>
