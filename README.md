# Gametion

Gametion is a doctor-in-the-loop mystery game screening prototype.

## What it does

- Doctor registers
- Doctor enters patient signs and issue notes
- AI generates a story-game with platformer style movement and branching decisions
- Doctor approves the case
- Doctor generates a shareable play link
- Patient plays the game with movement, jumping, and interactions
- The system logs choices, reaction time, movement behavior, and response patterns
- Doctor gets a report

## Run backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Run frontend

```bash
cd frontend
npm install
npm run dev
```

## Open

- Frontend: http://localhost:5173
- Backend: http://localhost:8000

## Important

This is a screening and decision-support prototype. It is not a diagnosis engine.
