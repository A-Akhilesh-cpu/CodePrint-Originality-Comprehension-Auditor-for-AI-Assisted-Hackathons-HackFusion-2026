// Pre-configured realistic demo fixtures for Codeprint HackFusion demo

export const DEMO_PRESETS = {
  "scenario-clean": {
    id: "scenario-clean",
    name: "Scenario A: Genuine 24-Hour Incremental Build",
    repoName: "syntax-errors/health-sync-ai",
    repoUrl: "https://github.com/syntax-errors/health-sync-ai",
    eventWindow: {
      startTime: "2026-08-28T11:00:00Z",
      endTime: "2026-08-29T11:00:00Z"
    },
    teamName: "Syntax Error(s)",
    description: "Ideal hackathon progression: project initialized 15m after kickoff, incremental feature branches, natural commit sizes and intervals, authentic team collaboration.",
    repoStats: {
      totalCommits: 22,
      totalAdditions: 3420,
      totalDeletions: 512,
      contributors: ["akhilesh-dev", "yaagnesh-k", "mrudhul-y"],
      primaryLanguage: "TypeScript",
      stars: 4,
      forks: 1
    },
    commits: [
      {
        sha: "a1c8f90",
        author: "akhilesh-dev",
        date: "2026-08-28T11:18:22Z",
        message: "Initial commit: scaffold Vite + React + Express template structure",
        stats: { additions: 245, deletions: 0, total: 245 },
        filesChanged: ["package.json", "src/App.tsx", "src/main.tsx", "vite.config.ts"],
        isInsideWindow: true
      },
      {
        sha: "b4d7e21",
        author: "yaagnesh-k",
        date: "2026-08-28T12:05:40Z",
        message: "feat: database schema for patient records and sensor telemetry",
        stats: { additions: 180, deletions: 12, total: 192 },
        filesChanged: ["backend/models/patient.model.ts", "backend/config/db.ts"],
        isInsideWindow: true
      },
      {
        sha: "c9e3a44",
        author: "mrudhul-y",
        date: "2026-08-28T13:40:15Z",
        message: "feat(ui): dashboard layout and vitals metrics visualizer",
        stats: { additions: 320, deletions: 25, total: 345 },
        filesChanged: ["src/components/VitalsDashboard.tsx", "src/styles/theme.css"],
        isInsideWindow: true
      },
      {
        sha: "d5f1b88",
        author: "akhilesh-dev",
        date: "2026-08-28T15:12:00Z",
        message: "feat(api): ingestion route for real-time BLE heart-rate stream",
        stats: { additions: 210, deletions: 30, total: 240 },
        filesChanged: ["backend/routes/telemetry.routes.ts", "backend/controllers/telemetry.ts"],
        isInsideWindow: true
      },
      {
        sha: "e8a2c19",
        author: "yaagnesh-k",
        date: "2026-08-28T17:30:45Z",
        message: "feat(ai): Gemini API prompt pipeline for anomaly risk scoring",
        stats: { additions: 290, deletions: 40, total: 330 },
        filesChanged: ["backend/services/geminiRiskEngine.ts"],
        isInsideWindow: true
      },
      {
        sha: "f2b9d77",
        author: "mrudhul-y",
        date: "2026-08-28T19:45:10Z",
        message: "feat(ui): live alert notification drawer with WebSocket listener",
        stats: { additions: 195, deletions: 15, total: 210 },
        filesChanged: ["src/components/AlertDrawer.tsx", "src/hooks/useSocket.ts"],
        isInsideWindow: true
      },
      {
        sha: "1a3e5c7",
        author: "akhilesh-dev",
        date: "2026-08-28T22:10:30Z",
        message: "refactor: optimize socket payload serialization and token auth",
        stats: { additions: 140, deletions: 85, total: 225 },
        filesChanged: ["backend/middleware/auth.ts", "backend/server.ts"],
        isInsideWindow: true
      },
      {
        sha: "2b4f6d8",
        author: "yaagnesh-k",
        date: "2026-08-29T01:30:15Z",
        message: "fix: handle edge case in ECG anomaly threshold boundary",
        stats: { additions: 65, deletions: 28, total: 93 },
        filesChanged: ["backend/services/geminiRiskEngine.ts", "backend/utils/ecgFilter.ts"],
        isInsideWindow: true
      },
      {
        sha: "3c5a7e9",
        author: "mrudhul-y",
        date: "2026-08-29T04:15:50Z",
        message: "feat: export emergency medical summary PDF for triage staff",
        stats: { additions: 280, deletions: 10, total: 290 },
        filesChanged: ["src/utils/pdfGenerator.ts", "src/components/ExportModal.tsx"],
        isInsideWindow: true
      },
      {
        sha: "4d6b8f0",
        author: "akhilesh-dev",
        date: "2026-08-29T07:20:10Z",
        message: "test: integration test suite for live stream to risk scoring",
        stats: { additions: 175, deletions: 35, total: 210 },
        filesChanged: ["backend/tests/pipeline.test.ts"],
        isInsideWindow: true
      },
      {
        sha: "5e7c9a1",
        author: "yaagnesh-k",
        date: "2026-08-29T09:40:00Z",
        message: "chore: polish error toasts, loading skeletons and demo seed data",
        stats: { additions: 110, deletions: 45, total: 155 },
        filesChanged: ["src/components/SkeletonLoader.tsx", "src/data/mockPatients.ts"],
        isInsideWindow: true
      },
      {
        sha: "6f8d0b2",
        author: "akhilesh-dev",
        date: "2026-08-29T10:35:12Z",
        message: "docs: final README with architecture diagrams, demo credentials and API docs",
        stats: { additions: 185, deletions: 20, total: 205 },
        filesChanged: ["README.md", "docs/architecture.png"],
        isInsideWindow: true
      }
    ],
    sampleCodeFiles: [
      {
        path: "backend/services/geminiRiskEngine.ts",
        language: "typescript",
        content: `import { GoogleGenAI } from '@google/genai';
import { ECGReading, PatientVitals } from '../models/types';

export class GeminiRiskEngine {
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  public async evaluateCriticalRisk(vitals: PatientVitals, ecg: ECGReading[]): Promise<RiskAssessment> {
    // Check if hardware sensor telemetry falls outside standard clinical baseline
    const isAnomalous = this.checkThresholdBoundaries(vitals);
    
    const prompt = \`Given real-time vitals (HR: \${vitals.heartRate}, SpO2: \${vitals.spO2}%, BP: \${vitals.systolic}/\${vitals.diastolic}) 
    and recent ST segment deviation \${ecg.stDeviation}mV, produce triage category: HIGH, ELEVATED, or NORMAL.\`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return {
      triageLevel: this.parseTriage(response.text),
      confidence: 0.94,
      generatedAt: new Date().toISOString()
    };
  }

  private checkThresholdBoundaries(v: PatientVitals): boolean {
    return v.heartRate < 45 || v.heartRate > 130 || v.spO2 < 90;
  }
}`
      },
      {
        path: "backend/middleware/auth.ts",
        language: "typescript",
        content: `import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const verifyJudgeToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'hackfusion-secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token expired or invalid signature' });
  }
};`
      }
    ],
    comprehensionQuestions: [
      {
        id: "q1",
        question: "In `backend/services/geminiRiskEngine.ts`, what triggers `isAnomalous` prior to querying the LLM?",
        snippet: "private checkThresholdBoundaries(v: PatientVitals): boolean {\n  return v.heartRate < 45 || v.heartRate > 130 || v.spO2 < 90;\n}",
        filePath: "backend/services/geminiRiskEngine.ts",
        lines: "30-32",
        options: [
          "It validates whether heart rate is outside 45-130 BPM or SpO2 drops below 90%",
          "It checks if the Gemini API key has exceeded quota limits",
          "It sanitizes the raw SQL telemetry before inserting to PostgreSQL",
          "It compresses the ST segment wave into a 16-bit float buffer"
        ],
        correctIndex: 0,
        explanation: "The method `checkThresholdBoundaries` explicitly performs a deterministic safety check on baseline telemetry (HR < 45 || HR > 130 || SpO2 < 90) before feeding data to the LLM."
      },
      {
        id: "q2",
        question: "In `backend/middleware/auth.ts`, how is the bearer token validated before reaching protected routes?",
        snippet: "const decoded = jwt.verify(token, process.env.JWT_SECRET || 'hackfusion-secret');\nreq.user = decoded;\nnext();",
        filePath: "backend/middleware/auth.ts",
        lines: "11-13",
        options: [
          "It extracts the token from the Authorization header and verifies its HMAC/RSA signature with jwt.verify() before setting req.user",
          "It caches the session in Redis without validating signature",
          "It performs an OAuth2 refresh handshake on every incoming packet",
          "It matches against a hardcoded plaintext array in local memory"
        ],
        correctIndex: 0,
        explanation: "`verifyJudgeToken` splits the Bearer header and uses `jwt.verify` to check signature authenticity before granting access."
      }
    ]
  },

  "scenario-prebuilt-dump": {
    id: "scenario-prebuilt-dump",
    name: "Scenario B: Pre-built Code Dump (High Risk)",
    repoName: "stealth-crew/full-stack-crm",
    repoUrl: "https://github.com/stealth-crew/full-stack-crm",
    eventWindow: {
      startTime: "2026-08-28T11:00:00Z",
      endTime: "2026-08-29T11:00:00Z"
    },
    teamName: "Stealth Crew",
    description: "Classic rulebook violation: 98% of the codebase (7,200+ lines) was committed in 2 massive commits 3 days before HackFusion began. Only minor text edits occurred inside the 24h event window.",
    repoStats: {
      totalCommits: 4,
      totalAdditions: 7450,
      totalDeletions: 15,
      contributors: ["stealth-coder"],
      primaryLanguage: "JavaScript",
      stars: 0,
      forks: 0
    },
    commits: [
      {
        sha: "99a0011",
        author: "stealth-coder",
        date: "2026-08-25T14:10:00Z",
        message: "Complete enterprise CRM with OAuth, Stripe billing, and dashboard",
        stats: { additions: 5890, deletions: 0, total: 5890 },
        filesChanged: ["src/index.js", "src/auth/jwt.js", "src/controllers/* (48 files)"],
        isInsideWindow: false
      },
      {
        sha: "88b1122",
        author: "stealth-coder",
        date: "2026-08-26T09:30:00Z",
        message: "add analytics charts and email notification worker",
        stats: { additions: 1420, deletions: 0, total: 1420 },
        filesChanged: ["src/workers/mailer.js", "src/analytics/engine.js"],
        isInsideWindow: false
      },
      {
        sha: "77c2233",
        author: "stealth-coder",
        date: "2026-08-28T14:40:00Z",
        message: "update title text in landing page",
        stats: { additions: 12, deletions: 8, total: 20 },
        filesChanged: ["src/components/Header.jsx"],
        isInsideWindow: true
      },
      {
        sha: "66d3344",
        author: "stealth-coder",
        date: "2026-08-29T08:15:00Z",
        message: "update README for hackathon submission",
        stats: { additions: 128, deletions: 7, total: 135 },
        filesChanged: ["README.md"],
        isInsideWindow: true
      }
    ],
    sampleCodeFiles: [
      {
        path: "src/workers/mailer.js",
        language: "javascript",
        content: `// Pre-built mailer worker from older proprietary project
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

module.exports = {
  sendInvoiceBatch: async (invoices) => {
    // Processes legacy invoice queues
    return invoices.map(i => transporter.sendMail({ to: i.email, subject: 'Invoice' }));
  }
};`
      }
    ],
    comprehensionQuestions: [
      {
        id: "q1",
        question: "In `src/workers/mailer.js`, what SMTP security and batching mechanism is implemented?",
        snippet: "port: 587,\nauth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }",
        filePath: "src/workers/mailer.js",
        lines: "4-5",
        options: [
          "Standard STARTTLS port 587 with environment-injected credentials",
          "Encrypted gRPC stream through local Tor proxy",
          "Serverless AWS SES webhook listener",
          "WebRTC peer-to-peer relay"
        ],
        correctIndex: 0,
        explanation: "The worker uses standard Nodemailer SMTP config over port 587 with credentials passed via environment variables."
      }
    ]
  },

  "scenario-outofwindow": {
    id: "scenario-outofwindow",
    name: "Scenario C: Out-of-Window Premature Commits (Advisory)",
    repoName: "night-owls/iot-traffic-mesh",
    repoUrl: "https://github.com/night-owls/iot-traffic-mesh",
    eventWindow: {
      startTime: "2026-08-28T11:00:00Z",
      endTime: "2026-08-29T11:00:00Z"
    },
    teamName: "Night Owls",
    description: "Team began developing core traffic routing algorithms 6 hours before official kickoff. Active development continued inside the window, but pre-event work requires judge clarification.",
    repoStats: {
      totalCommits: 14,
      totalAdditions: 4120,
      totalDeletions: 430,
      contributors: ["owl-lead", "owl-sensor"],
      primaryLanguage: "Python",
      stars: 1,
      forks: 0
    },
    commits: [
      {
        sha: "111aaa",
        author: "owl-lead",
        date: "2026-08-28T05:15:00Z",
        message: "WIP: Dijkstra traffic routing algorithm with queue weighting",
        stats: { additions: 1850, deletions: 0, total: 1850 },
        filesChanged: ["routing/mesh_dijkstra.py", "routing/graph.py"],
        isInsideWindow: false
      },
      {
        sha: "222bbb",
        author: "owl-sensor",
        date: "2026-08-28T08:30:00Z",
        message: "WIP: Simulated camera node feed generator",
        stats: { additions: 620, deletions: 10, total: 630 },
        filesChanged: ["sensors/camera_sim.py"],
        isInsideWindow: false
      },
      {
        sha: "333ccc",
        author: "owl-lead",
        date: "2026-08-28T12:00:00Z",
        message: "feat: connect live WebSocket feed to router node",
        stats: { additions: 410, deletions: 45, total: 455 },
        filesChanged: ["server/ws_bridge.py"],
        isInsideWindow: true
      },
      {
        sha: "444ddd",
        author: "owl-sensor",
        date: "2026-08-28T16:20:00Z",
        message: "feat: emergency vehicle green-wave priority override",
        stats: { additions: 350, deletions: 20, total: 370 },
        filesChanged: ["routing/priority.py"],
        isInsideWindow: true
      },
      {
        sha: "555eee",
        author: "owl-lead",
        date: "2026-08-29T02:10:00Z",
        message: "feat: web dashboard with dynamic congestion heatmap",
        stats: { additions: 590, deletions: 110, total: 700 },
        filesChanged: ["web/templates/index.html", "web/static/map.js"],
        isInsideWindow: true
      },
      {
        sha: "666fff",
        author: "owl-lead",
        date: "2026-08-29T09:15:00Z",
        message: "docs: add benchmark report and latency charts",
        stats: { additions: 300, deletions: 245, total: 545 },
        filesChanged: ["README.md", "benchmarks/results.json"],
        isInsideWindow: true
      }
    ],
    sampleCodeFiles: [
      {
        path: "routing/mesh_dijkstra.py",
        language: "python",
        content: `import heapq

class TrafficMeshRouter:
    def __init__(self, node_graph):
        self.graph = node_graph

    def compute_optimal_path(self, start_node, end_node, emergency_mode=False):
        # Priority queue stores tuples of (total_latency, current_node, path)
        queue = [(0, start_node, [start_node])]
        visited = set()

        while queue:
            (cost, current, path) = heapq.heappop(queue)
            if current in visited:
                continue
            visited.add(current)

            if current == end_node:
                return {"path": path, "total_travel_time_sec": cost}

            for neighbor, weight in self.graph.get(current, {}).items():
                if neighbor not in visited:
                    effective_weight = weight * 0.1 if emergency_mode else weight
                    heapq.heappush(queue, (cost + effective_weight, neighbor, path + [neighbor]))
        return None`
      }
    ],
    comprehensionQuestions: [
      {
        id: "q1",
        question: "In `routing/mesh_dijkstra.py`, how does `emergency_mode` adjust traffic route weighting?",
        snippet: "effective_weight = weight * 0.1 if emergency_mode else weight",
        filePath: "routing/mesh_dijkstra.py",
        lines: "21",
        options: [
          "It reduces edge weight by 90% (multiplier 0.1) to prioritize emergency transit corridors",
          "It turns off all traffic lights in the simulation loop",
          "It raises a RuntimeError if the queue contains more than 100 intersections",
          "It drops non-emergency packets at the physical network switch layer"
        ],
        correctIndex: 0,
        explanation: "When `emergency_mode` is True, `effective_weight` is scaled down to `weight * 0.1`, making prioritized lanes artificially faster in Dijkstra pathfinding."
      }
    ]
  }
};
