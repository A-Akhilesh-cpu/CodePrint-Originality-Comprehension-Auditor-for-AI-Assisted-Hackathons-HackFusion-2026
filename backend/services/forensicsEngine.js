/**
 * Codeprint Git Forensics Engine
 * Implements rule-based, deterministic, explainable auditing of commit histories
 * against official hackathon event windows and natural development heuristics.
 */

export function analyzeRepoCommits(commits, eventWindow, repoStats = {}) {
  const startTime = new Date(eventWindow.startTime).getTime();
  const endTime = new Date(eventWindow.endTime).getTime();
  const gracePeriodMs = 30 * 60 * 1000; // 30 min buffer for submission push

  let totalCommits = commits.length;
  let totalAdditions = 0;
  let totalDeletions = 0;

  let insideWindowCommits = 0;
  let preWindowCommits = 0;
  let postWindowCommits = 0;

  let insideWindowAdditions = 0;
  let preWindowAdditions = 0;
  let postWindowAdditions = 0;

  const anomalies = [];
  const processedCommits = [];

  // Sort chronologically ascending
  const sortedCommits = [...commits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  sortedCommits.forEach((c) => {
    const commitTime = new Date(c.date).getTime();
    const additions = c.stats?.additions || 0;
    const deletions = c.stats?.deletions || 0;

    totalAdditions += additions;
    totalDeletions += deletions;

    let windowStatus = "INSIDE"; // INSIDE, PRE, POST

    if (commitTime < startTime) {
      windowStatus = "PRE";
      preWindowCommits++;
      preWindowAdditions += additions;
    } else if (commitTime > endTime + gracePeriodMs) {
      windowStatus = "POST";
      postWindowCommits++;
      postWindowAdditions += additions;
    } else {
      insideWindowCommits++;
      insideWindowAdditions += additions;
    }

    processedCommits.push({
      ...c,
      windowStatus,
      isInsideWindow: windowStatus === "INSIDE"
    });
  });

  // Calculate percentages
  const preWindowAdditionPct = totalAdditions > 0 ? (preWindowAdditions / totalAdditions) * 100 : 0;
  const insideWindowAdditionPct = totalAdditions > 0 ? (insideWindowAdditions / totalAdditions) * 100 : 100;
  const postWindowAdditionPct = totalAdditions > 0 ? (postWindowAdditions / totalAdditions) * 100 : 0;

  // --- RULE 1: Pre-Window Commits Detection ---
  if (preWindowCommits > 0) {
    const isCritical = preWindowAdditionPct > 35 || preWindowAdditions > 1500;
    anomalies.push({
      id: "anomaly-pre-window",
      type: "PRE_EVENT_COMMITS",
      severity: isCritical ? "CRITICAL" : "WARNING",
      title: `${preWindowCommits} Commit(s) Prior to Kickoff`,
      description: `${preWindowCommits} commit(s) accounting for ${preWindowAdditions.toLocaleString()} lines (${preWindowAdditionPct.toFixed(1)}% of total code) were committed before the official event start (${new Date(startTime).toLocaleString()}).`,
      impact: isCritical ? -45 : -25,
      evidence: sortedCommits.filter(c => new Date(c.date).getTime() < startTime).map(c => ({
        sha: c.sha.substring(0, 7),
        date: c.date,
        message: c.message,
        additions: c.stats?.additions || 0
      }))
    });
  } else {
    anomalies.push({
      id: "positive-clean-start",
      type: "CLEAN_START_CONFIRMED",
      severity: "POSITIVE",
      title: "Clean Kickoff Verified",
      description: "All repository activity commenced strictly after the official hackathon start timestamp. Zero pre-event commits found.",
      impact: +5
    });
  }

  // --- RULE 2: Implausible Diff Spikes / Pre-built Dump Detection ---
  const massiveDiffCommits = sortedCommits.filter(c => (c.stats?.additions || 0) > 1500);
  if (massiveDiffCommits.length > 0) {
    massiveDiffCommits.forEach(c => {
      const commitAdditions = c.stats?.additions || 0;
      const pctOfTotal = totalAdditions > 0 ? (commitAdditions / totalAdditions) * 100 : 0;
      
      anomalies.push({
        id: `anomaly-massive-diff-${c.sha}`,
        type: "MASSIVE_CODE_DUMP",
        severity: pctOfTotal > 50 ? "CRITICAL" : "WARNING",
        title: `Massive Code Ingestion: ${commitAdditions.toLocaleString()} lines in 1 commit`,
        description: `Commit "${c.message}" (${c.sha.substring(0, 7)}) introduced ${commitAdditions.toLocaleString()} lines (${pctOfTotal.toFixed(1)}% of repo total). Large bulk dumps without preceding incremental structure often signify copied boilerplate or pre-built modules.`,
        impact: pctOfTotal > 50 ? -35 : -20,
        evidence: [{ sha: c.sha.substring(0, 7), date: c.date, message: c.message, additions: commitAdditions }]
      });
    });
  }

  // --- RULE 3: Post-Window Commits ---
  if (postWindowCommits > 0) {
    anomalies.push({
      id: "anomaly-post-window",
      type: "POST_EVENT_COMMITS",
      severity: "WARNING",
      title: `${postWindowCommits} Commit(s) After Official Cutoff`,
      description: `${postWindowCommits} commit(s) were recorded after the submission deadline and 30-minute grace window.`,
      impact: -15,
      evidence: sortedCommits.filter(c => new Date(c.date).getTime() > endTime + gracePeriodMs).map(c => ({
        sha: c.sha.substring(0, 7),
        date: c.date,
        message: c.message
      }))
    });
  }

  // --- RULE 4: Commit Frequency & Cadence Evaluation ---
  if (totalCommits >= 6 && insideWindowCommits >= 5) {
    anomalies.push({
      id: "positive-cadence",
      type: "HEALTHY_INCREMENTAL_PROGRESSION",
      severity: "POSITIVE",
      title: "Authentic Incremental Development",
      description: `Observed steady commit velocity across the 24-hour sprint (${totalCommits} commits across multiple milestones), matching organic student hackathon development.`,
      impact: +5
    });
  } else if (totalCommits <= 3 && totalAdditions > 2000) {
    anomalies.push({
      id: "anomaly-sparse-commits",
      type: "UNNATURAL_COMMIT_SPARSITY",
      severity: "WARNING",
      title: "Extremely Sparse Commit Count",
      description: `Only ${totalCommits} total commit(s) for a ${totalAdditions.toLocaleString()} line project. Suggests whole-project drops rather than in-event iterative coding.`,
      impact: -20
    });
  }

  // --- CALCULATE SCORES ---
  // 1. Timeline Score (0-100)
  let timelineScore = 100;
  if (totalAdditions > 0) {
    // Heavily penalize pre-window code
    timelineScore = Math.max(10, Math.round(insideWindowAdditionPct - (preWindowAdditionPct * 1.2) - (postWindowAdditionPct * 0.5)));
  }

  // 2. Diff Distribution Score (0-100)
  let diffScore = 100;
  if (massiveDiffCommits.length > 0) {
    diffScore -= (massiveDiffCommits.length * 25);
  }
  if (totalCommits <= 3 && totalAdditions > 2000) {
    diffScore -= 20;
  }
  diffScore = Math.max(15, Math.min(100, diffScore));

  // 3. Default Comprehension Baseline Score (0-100)
  // Initially derived from forensics heuristics, updated when quiz is taken
  let initialComprehensionScore = 90;
  if (timelineScore < 50 || diffScore < 50) {
    initialComprehensionScore = 60; // Flagged for higher scrutiny
  }

  // 4. Composite Confidence Score (0-100)
  // 40% Timeline + 30% Diff Structure + 30% Comprehension
  const compositeScore = Math.round(
    (timelineScore * 0.40) + (diffScore * 0.30) + (initialComprehensionScore * 0.30)
  );

  // Determine Verdict
  let verdict = "GENUINE_BUILD";
  let verdictLabel = "High Confidence — Authentic Build";
  let verdictTheme = "emerald";

  if (compositeScore < 50 || preWindowAdditionPct > 40) {
    verdict = "HIGH_RISK_DETECTED";
    verdictLabel = "High Risk — Pre-built Anomaly Detected";
    verdictTheme = "rose";
  } else if (compositeScore < 80 || preWindowCommits > 0 || massiveDiffCommits.length > 0) {
    verdict = "MANUAL_REVIEW_ADVISED";
    verdictLabel = "Advisory — Manual Review Recommended";
    verdictTheme = "amber";
  }

  return {
    compositeScore: Math.max(5, Math.min(99, compositeScore)),
    verdict,
    verdictLabel,
    verdictTheme,
    scores: {
      timeline: timelineScore,
      diffDistribution: diffScore,
      comprehension: initialComprehensionScore
    },
    metrics: {
      totalCommits,
      totalAdditions,
      totalDeletions,
      insideWindowCommits,
      preWindowCommits,
      postWindowCommits,
      insideWindowAdditionPct: Math.round(insideWindowAdditionPct),
      preWindowAdditionPct: Math.round(preWindowAdditionPct),
      postWindowAdditionPct: Math.round(postWindowAdditionPct)
    },
    anomalies,
    commits: processedCommits
  };
}
