import express from 'express';
import { DEMO_PRESETS } from '../data/demoFixtures.js';
import { analyzeRepoCommits } from '../services/forensicsEngine.js';
import { GitHubService } from '../services/githubService.js';
import { ComprehensionService } from '../services/comprehensionService.js';

const router = express.Router();
const comprehensionService = new ComprehensionService();

/**
 * GET /api/presets
 * Return list of all pre-configured hackathon demo scenarios
 */
router.get('/presets', (req, res) => {
  const presetsSummary = Object.values(DEMO_PRESETS).map(p => ({
    id: p.id,
    name: p.name,
    teamName: p.teamName,
    repoName: p.repoName,
    repoUrl: p.repoUrl,
    description: p.description
  }));
  res.json({ success: true, presets: presetsSummary });
});

/**
 * POST /api/audit
 * Audits a public repository or demo preset against the specified event window
 */
router.post('/audit', async (req, res) => {
  try {
    const { repoUrl, eventWindow, presetId, githubToken } = req.body;

    // Default HackFusion 2026 Event Window if none provided
    const targetWindow = eventWindow || {
      startTime: "2026-08-28T11:00:00Z",
      endTime: "2026-08-29T11:00:00Z"
    };

    // Scenario 1: Using a Demo Preset
    if (presetId && DEMO_PRESETS[presetId]) {
      const fixture = DEMO_PRESETS[presetId];
      const auditResult = analyzeRepoCommits(fixture.commits, targetWindow, fixture.repoStats);
      const questions = await comprehensionService.generateQuestions([], fixture.comprehensionQuestions);

      return res.json({
        success: true,
        isPreset: true,
        presetId,
        repo: {
          name: fixture.repoName,
          url: fixture.repoUrl,
          teamName: fixture.teamName,
          stats: fixture.repoStats,
          description: fixture.description
        },
        eventWindow: targetWindow,
        audit: auditResult,
        comprehension: {
          questions,
          isEvaluated: false,
          userScore: null
        }
      });
    }

    // Scenario 2: Live GitHub Repository Audit
    if (!repoUrl) {
      return res.status(400).json({ success: false, error: 'Please provide a repository URL or select a demo preset.' });
    }

    const ghService = new GitHubService(githubToken || process.env.GITHUB_TOKEN);
    const parsed = ghService.parseRepoUrl(repoUrl);

    if (!parsed) {
      return res.status(400).json({
        success: false,
        error: 'Invalid GitHub URL format. Please enter a valid URL like https://github.com/owner/repo or owner/repo'
      });
    }

    try {
      // 1. Fetch live repository details
      const repoInfo = await ghService.getRepoInfo(parsed.owner, parsed.repo);

      // 2. Fetch commit history and diffs
      const commits = await ghService.getCommitTimeline(parsed.owner, parsed.repo, 40);

      // 3. Fetch source files for comprehension check
      const sourceFiles = await ghService.getSourceFiles(parsed.owner, parsed.repo);

      // 4. Run Forensics Analysis Engine
      const auditResult = analyzeRepoCommits(commits, targetWindow, repoInfo);

      // 5. Generate Code-Grounded Comprehension Questions
      const questions = await comprehensionService.generateQuestions(sourceFiles);

      return res.json({
        success: true,
        isPreset: false,
        repo: {
          name: repoInfo.fullName,
          url: `https://github.com/${repoInfo.fullName}`,
          teamName: parsed.owner,
          stats: {
            totalCommits: commits.length,
            primaryLanguage: repoInfo.primaryLanguage,
            stars: repoInfo.stars,
            forks: repoInfo.forks
          },
          description: repoInfo.description
        },
        eventWindow: targetWindow,
        audit: auditResult,
        comprehension: {
          questions,
          isEvaluated: false,
          userScore: null
        },
        sourceFilesSummary: sourceFiles.map(f => ({ path: f.path, size: f.size }))
      });
    } catch (apiErr) {
      console.warn(`GitHub API call failed (${apiErr.message}). Fallback to closest preset or friendly notice.`);
      
      // If rate limited or private, offer clean guidance
      if (apiErr.message.includes('API rate limit exceeded') || apiErr.message.includes('Not Found')) {
        return res.status(429).json({
          success: false,
          error: `GitHub API Notice: ${apiErr.message}. For instant presentation review, please test using one of our built-in HackFusion presets!`,
          isRateLimited: true
        });
      }

      throw apiErr;
    }
  } catch (err) {
    console.error('Audit handler error:', err);
    res.status(500).json({ success: false, error: err.message || 'Internal error processing repository audit.' });
  }
});

/**
 * POST /api/comprehension/verify
 * Evaluates live answers from the judge / participant quiz and updates total confidence
 */
router.post('/comprehension/verify', (req, res) => {
  try {
    const { answers, questions, auditScores } = req.body;

    if (!answers || !questions) {
      return res.status(400).json({ success: false, error: 'Missing answers or questions payload' });
    }

    const evaluation = comprehensionService.evaluateAnswers(answers, questions);

    // Recalculate composite confidence score with the actual quiz result
    const timelineScore = auditScores?.timeline ?? 85;
    const diffScore = auditScores?.diffDistribution ?? 80;
    const newComprehensionScore = evaluation.comprehensionScore;

    const updatedComposite = Math.round(
      (timelineScore * 0.40) + (diffScore * 0.30) + (newComprehensionScore * 0.30)
    );

    let updatedVerdict = "GENUINE_BUILD";
    let updatedVerdictLabel = "High Confidence — Authentic Build";
    let updatedVerdictTheme = "emerald";

    if (updatedComposite < 50) {
      updatedVerdict = "HIGH_RISK_DETECTED";
      updatedVerdictLabel = "High Risk — Pre-built or Comprehension Failure";
      updatedVerdictTheme = "rose";
    } else if (updatedComposite < 80) {
      updatedVerdict = "MANUAL_REVIEW_ADVISED";
      updatedVerdictLabel = "Advisory — Manual Review Recommended";
      updatedVerdictTheme = "amber";
    }

    res.json({
      success: true,
      evaluation,
      updatedScores: {
        timeline: timelineScore,
        diffDistribution: diffScore,
        comprehension: newComprehensionScore,
        composite: updatedComposite,
        verdict: updatedVerdict,
        verdictLabel: updatedVerdictLabel,
        verdictTheme: updatedVerdictTheme
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
