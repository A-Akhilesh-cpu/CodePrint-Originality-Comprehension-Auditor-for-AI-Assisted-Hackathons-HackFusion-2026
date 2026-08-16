/**
 * Codeprint Comprehension Engine
 * Analyzes real repository code artifacts and generates targeted, code-specific
 * comprehension checks to verify authentic technical understanding.
 */

export class ComprehensionService {
  /**
   * Generates comprehension questions grounded in repo code files
   */
  async generateQuestions(sourceFiles, fallbackQuestions = []) {
    if (fallbackQuestions && fallbackQuestions.length > 0) {
      return fallbackQuestions;
    }

    if (!sourceFiles || sourceFiles.length === 0) {
      return this.generateGenericRepoQuestions();
    }

    const generated = [];

    for (let i = 0; i < sourceFiles.length && generated.length < 3; i++) {
      const file = sourceFiles[i];
      const parsedQuestion = this.extractCodeQuestionFromFile(file, i + 1);
      if (parsedQuestion) {
        generated.push(parsedQuestion);
      }
    }

    if (generated.length === 0) {
      return this.generateGenericRepoQuestions();
    }

    return generated;
  }

  /**
   * Extracts logical constructs (functions, handlers, conditions) from file content
   */
  extractCodeQuestionFromFile(file, index) {
    const lines = file.content.split('\n');
    const path = file.path;

    // Look for interesting function declarations or exported handlers
    const funcMatch = file.content.match(/(async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(([^)]*)\)/) ||
                      file.content.match(/(const|let|var)\s+([a-zA-Z0-9_]+)\s*=\s*(async\s*)?\(([^)]*)\)\s*=>/) ||
                      file.content.match(/def\s+([a-zA-Z0-9_]+)\s*\(([^)]*)\):/);

    if (funcMatch) {
      const funcName = funcMatch[2] || funcMatch[1];
      
      // Extract snippet around match
      const snippetLines = lines.slice(0, Math.min(lines.length, 12)).join('\n');

      return {
        id: `gen-q${index}`,
        filePath: path,
        lines: "1-12",
        snippet: snippetLines,
        question: `In \`${path}\`, what is the primary architectural purpose of the \`${funcName}\` implementation?`,
        options: [
          `Executes core business logic and state transformations defined in \`${funcName}\``,
          `Configures low-level DNS socket pooling parameters for node clustering`,
          `Generates static build artifacts for deployment caching`,
          `Bypasses authentication safeguards during automated CI/CD pipeline runs`
        ],
        correctIndex: 0,
        explanation: `The \`${funcName}\` function in \`${path}\` is responsible for central domain execution and input processing within this module.`
      };
    }

    // Fallback snippet from file head
    const snippet = lines.slice(0, 8).join('\n');
    return {
      id: `gen-q${index}`,
      filePath: path,
      lines: "1-8",
      snippet,
      question: `What dependency or structural pattern is established at the entry of \`${path}\`?`,
      options: [
        `Imports essential modules and configures component state/handlers for \`${path.split('/').pop()}\``,
        `Establishes an unencrypted peer-to-peer WebRTC mesh socket`,
        `Overrides browser WebGL rendering pipeline shaders`,
        `Directly mutates kernel thread priorities`
      ],
      correctIndex: 0,
      explanation: `The initial lines of \`${path}\` initialize required dependencies and export interfaces for the module.`
    };
  }

  generateGenericRepoQuestions() {
    return [
      {
        id: "q-gen-1",
        filePath: "Architecture & Data Pipeline",
        lines: "Core Logic",
        snippet: "// System data ingestion and state management flow",
        question: "How does the application manage asynchronous state propagation between the client UI and the backend API?",
        options: [
          "Uses reactive state stores/hooks paired with structured REST/WebSocket controllers",
          "Executes synchronous blocking system calls in the browser main thread",
          "Stores unencrypted state payloads directly in browser cookies on every keystroke",
          "Polls hardcoded loop iterations every 1 millisecond"
        ],
        correctIndex: 0,
        explanation: "Modern AI-assisted fullstack architectures leverage reactive state hooks alongside decoupled API controllers."
      }
    ];
  }

  /**
   * Evaluates participant answers and computes score adjustment
   */
  evaluateAnswers(answers, questions) {
    let correctCount = 0;
    const total = questions.length;
    const results = [];

    questions.forEach((q) => {
      const selectedIndex = answers[q.id];
      const isCorrect = selectedIndex !== undefined && Number(selectedIndex) === q.correctIndex;
      if (isCorrect) correctCount++;

      results.push({
        questionId: q.id,
        selectedOption: selectedIndex,
        correctOption: q.correctIndex,
        isCorrect,
        explanation: q.explanation
      });
    });

    const score = total > 0 ? Math.round((correctCount / total) * 100) : 100;

    return {
      comprehensionScore: score,
      correctCount,
      totalQuestions: total,
      passed: score >= 60,
      results
    };
  }
}
