# Codeprint
**Originality & Comprehension Auditor for AI-Assisted Hackathons**

*MRD · PRD · MVP — prepared for HackFusion 2026, Round 1 (Chennai Institute of Technology)*

**One-line pitch:** The tool hackathons need because their own rulebooks now say *"AI is welcome, but you must understand your code"* — with no scalable way to check it.

---

## Part 1 — Market Requirements Document (MRD)

### The Problem
AI coding assistants are no longer the exception in student hackathons — they're the explicit policy. HackFusion's own rulebook welcomes ChatGPT, Claude, Gemini, Cursor, and GitHub Copilot, and requires every participant to understand, validate, and explain whatever AI helped write. That's a good rule. It's also currently unenforceable at scale — the only stated verification method is a judge manually opening a repo and eyeballing the commit log, which breaks down past a dozen teams and says nothing about whether a team actually understands their own code.

### Why This Market Exists Now
This gap is recent and widening every semester. Two years ago, most rulebooks either banned AI tools outright or ignored the question. Now the default position — visible in HackFusion's own policy — is to actively permit them, which is the right call, but it quietly created a verification problem that didn't exist before. Every organizing committee that writes an "AI welcome, but you must understand it" rule inherits this exact gap, with no standard way to check it.

### Target Market
- **Primary:** student hackathon organizing committees — the people writing rules like HackFusion's and currently having no way to enforce them
- **Secondary:** coding bootcamps and university project-evaluation panels, facing the identical question every semester with capstone and major projects
- **Tertiary (future):** technical hiring teams running take-home coding assignments — same unsolved question, higher stakes

### Competitive Landscape

| Existing option | What it does | What it misses |
|---|---|---|
| Manual git-log review (status quo) | A judge opens the repo and looks | Doesn't scale, inconsistent per judge, easy to miss patterns in a five-minute skim |
| Academic plagiarism checkers (MOSS, Codequiry) | Compares code similarity *between submissions* | Doesn't touch AI-generated code or timing — a team can submit fully original-looking code and still not understand a line of it |
| AI-content detectors (GPTZero-style, for code) | Tries to guess AI vs. human authorship | Unreliable on code, and irrelevant here — HackFusion doesn't ban AI code, so "AI or not" is the wrong question |

Nothing on the market combines objective commit-forensics with an interactive comprehension check. That combination is the actual gap.

### Differentiation
Codeprint doesn't try to answer "was this AI-written?" — that question doesn't matter under a policy that permits AI tools. It answers the question the rulebook actually asks: *was this built in the window, and does this team understand it?*

---

## Part 2 — Product Requirements Document (PRD)

### Vision
Give any judge, in any hackathon, a single evidence-backed confidence score per team in the time it takes to read one dashboard row — replacing an unscalable manual skim with something fast, consistent, and fair.

### Primary User
**The Judge** — typically reviewing 10–40 team repos in a tight window, not always a specialist in every stack every team used, currently expected to manually infer "did they build this, do they get it?" from a raw commit log.

### Core User Story
> As a hackathon judge, I want a single score and a short evidence trail per team, so I can spend my limited review time on genuinely borderline cases instead of treating every team's git history as equally suspicious.

### Core Features
1. **Repo Timeline Ingestion** — organizer pastes the public repo URL plus the official event start/end timestamps once; Codeprint pulls the full commit history via the GitHub API.
2. **Anomaly Flagging** — flags commits before the event start time, single commits with an implausibly large diff relative to the team's overall pace, and squashed-merge patterns that erase real history.
3. **Comprehension Quiz Generator** — an LLM reads the actual repo and generates 5–8 questions tied to real lines of code (not generic questions any team could Google).
4. **Live Answer Scoring** — teams answer in a timed text box; answers are checked for consistency against what the code actually does, so there's no single "correct phrasing" to memorize.
5. **Judge Dashboard** — one row per team: a 0–100 confidence score, color-coded, with every flag laid out underneath as evidence — never as a verdict.
6. **Organizer Console** — set the event window once, invite judges, export results as CSV for prize-committee records.

### Non-Functional Requirements
- **Never auto-disqualifies.** The score is advisory; a human always makes the final call. This is deliberate — false positives (someone who coded offline for six hours, then pushed once) are inevitable and shouldn't end a team's night by themselves.
- **Transparent methodology**, published to participants before the event — nobody should discover the rules of a "gotcha" tool after the fact.
- **Touches only public data** the team already agreed to make public under HackFusion's own submission rules. No private-account access, no personal data beyond a GitHub handle.
- **Every score ships with its evidence.** No black-box numbers.

### Success Metrics
- Average judge time spent per team evaluated (target: materially lower than manual review)
- Judge agreement rate with flagged teams on manual double-check
- Reduction in post-event disqualification disputes
- Adoption across more than one event — proves it generalizes past HackFusion

### Out of Scope (for now)
- Claiming to detect "AI-written code" as a binary — wrong question, and unreliable
- Auto-disqualification of any kind
- Private repos or non-GitHub hosts (GitLab, Bitbucket) — v2 territory

### Risks & Open Questions
- **False positives from unusual-but-legit workflows** — mitigated by keeping the score advisory, never automatic.
- **Gameable answers if questions are too generic** — mitigated by generating questions from the *specific* repo, including edge-case and failure-mode questions that are hard to fake without real understanding.
- **Trust** — this only works if organizers are transparent about it upfront. Sprung on participants afterward, it would (fairly) feel adversarial instead of protective.

---

## Part 3 — MVP Definition

### MVP Goal
Prove the core claim — that commit-timeline forensics plus a code-specific comprehension check beats a five-minute manual skim — without building the full judge platform yet.

### In Scope for v1

| Feature | Why it's in v1 |
|---|---|
| Repo URL + event-window input | The entire pipeline depends on this |
| Commit timeline pull (GitHub API) | Core data source |
| Anomaly flags: out-of-window commits, oversized single diffs | Cheapest signal to compute, highest immediate credibility |
| 0–100 confidence score with evidence list | The actual deliverable a judge sees |
| Single-page dashboard, one repo at a time | No need for multi-team org tooling yet |

### Deferred to v2+
- Live comprehension quiz generation and answer-scoring — the hardest, most valuable piece, and it needs real testing before it's trustworthy
- Multi-team organizer console, CSV export, judge accounts
- Multi-language / non-GitHub support
- Any "AI-generation fingerprinting" heuristic — genuinely hard to do responsibly, deliberately excluded from v1 rather than shipped half-baked

### Suggested Stack
Maps cleanly onto tools you already know:
- **Backend:** Node/Express, calling the GitHub REST API for commit and diff data
- **Frontend:** React dashboard — repo-input field, timeline visualization, score card
- **Scoring logic (v1):** plain JS rules engine — timestamp comparison, diff-size thresholds. No ML needed yet, which keeps v1 honest and fully explainable
- **v2 addition:** an LLM API call, once you're ready to build the comprehension-quiz piece

### The Realistic Pre-Submission Prototype
For the "Prototype/Repository (if available)" bonus points specifically, you don't need all of v1. A repo with the GitHub API commit-pull working, the out-of-window and oversized-diff flags computing correctly, and a plain React page showing the score for one test repo is a legitimate, honest prototype to link. It's a few focused hours for someone with your stack experience, not a weekend project.

---

## Mapping to Your Round 1 Deck

| HackFusion slide | Pull from |
|---|---|
| Problem Statement | MRD → "The Problem" + "Why This Market Exists Now" |
| Proposed Solution | PRD → "Vision" + "Core User Story" |
| Features | PRD → "Core Features" (trim to your strongest 4–6) |
| Idea/Approach | MVP → "Suggested Stack" |
| System Architecture/Workflow | PRD → "Core Features" 1→5, in sequence — that's literally your pipeline |
| Innovation & Existing Solutions | MRD → "Competitive Landscape" table |
| Impact & Future Scope | PRD → "Success Metrics" + MVP → "Deferred to v2+" |
