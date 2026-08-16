# Codeprint 🛡️
> **Originality & Comprehension Auditor for AI-Assisted Hackathons**  
> *Developed for HackFusion 2026 — Department of CSE, Chennai Institute of Technology*  
> **Repository:** [A-Akhilesh-cpu/CodePrint-Originality-Comprehension-Auditor-for-AI-Assisted-Hackathons-HackFusion-2026](https://github.com/A-Akhilesh-cpu/CodePrint-Originality-Comprehension-Auditor-for-AI-Assisted-Hackathons-HackFusion-2026)

---

## 👥 Team Information
- **Team Name:** `Syntax Error(s)`
- **Team Leader:** Akhilesh Anumanchipalle
- **Team Members:** Yaagnesh Konakalla, Mrudhul Yenugudhati
- **Project:** Codeprint (Prototype & Auditor Engine)

---

## 🎯 The Core Problem & Value Proposition
HackFusion's official rulebook permits AI coding tools like ChatGPT, Claude, Cursor, and GitHub Copilot, but mandates:
1. Projects must be built **entirely from scratch during the 24-hour event window**.
2. Participants must **understand, validate, and explain** all AI-assisted code.
3. Plagiarism or pre-built code will result in disqualification.

**The Gap:** Skimming raw git logs for 40+ teams in a tight judging window is impossible. Codeprint provides judges with a single, evidence-backed confidence score ($0-100\%$) pairing:
- **Git Commit Forensics Engine**: Audits commit timestamps against the official 24h event window, identifies out-of-window code, diff spikes, and squashed dumps.
- **Code-Grounded Comprehension Engine**: Extracts actual AST/code functions from the repo to generate interactive, repo-specific technical verification checks.
- **Advisory Judge Dashboard**: Interactive visual timeline, anomaly evidence trail, and exportable audit report cards. Codeprint *informs* judges; it never auto-disqualifies.

---

## 🏗️ System Architecture

```
CodePrint/
├── backend/                  # Node.js + Express REST API
│   ├── data/demoFixtures.js  # Pre-loaded hackathon scenarios (Clean, Dump, Out-of-Window)
│   ├── routes/auditRoutes.js # API endpoints (/api/audit, /api/comprehension/verify)
│   ├── services/
│   │   ├── forensicsEngine.js       # Rule-based commit timeline and diff scoring
│   │   ├── githubService.js         # GitHub REST API client (commits, diffs, tree)
│   │   └── comprehensionService.js  # Repo-grounded question generator & evaluator
│   └── server.js             # Express server entry point (Port 5000)
│
├── frontend/                 # Vite + React + TailwindCSS Judge Dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Brand, demo switchers & header controls
│   │   │   ├── AuditInputForm.jsx       # Public GitHub repo URL + Event Window picker
│   │   │   ├── ScoreCard.jsx            # Radial 0-100 score gauge & verdict badges
│   │   │   ├── TimelineVisualizer.jsx   # Chart.js commit timeline & diff volume chart
│   │   │   ├── AnomalyEvidenceList.jsx  # Categorized severity findings & commit trail
│   │   │   ├── ComprehensionQuizModal.jsx # Live code comprehension test modal
│   │   │   └── ReportExportModal.jsx    # Printable judge sheet & JSON export
│   │   ├── App.jsx                      # Main application orchestrator
│   │   └── index.css                    # Cyber dark-mode theme styles
│   └── package.json
│
├── Codeprint_PRD_MVP_MRD.md          # Market & Product Requirements Document
├── Syntax Error(s)_HackFusionPPT.pdf # Exported presentation deck
├── codeprint_system_architecture.png # System architecture diagram
└── package.json                      # Monorepo developer scripts
```

---

## 🚀 Running the Prototype Locally

### 1. Start the Backend API
```bash
cd backend
npm install
npm start
```
*Backend runs on `http://localhost:5000`*

### 2. Start the Frontend Dashboard
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`*

---

## 🧪 Built-in Test Scenarios
Click any demo preset button in the header or audit form to test instantly with zero API setup:
1. **Scenario A (Genuine Build - 97/100):** Clean 24-hour incremental commit history, balanced diffs, authentic team collaboration.
2. **Scenario B (Pre-built Dump - 45/100):** 98% of code committed 3 days prior to kickoff in 2 massive commits, minimal inside-window activity.
3. **Scenario C (Out-of-Window - 62/100):** Algorithm development started 6 hours before kickoff, flagged for judge review.
