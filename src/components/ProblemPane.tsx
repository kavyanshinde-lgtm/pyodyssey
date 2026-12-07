import { useState, useEffect } from 'react';
import type { Lesson } from '../data/curriculum';
import type { GoalResult, ValidationReport } from '../engine/linter';
import { normalizeOutput } from '../engine/linter';
import { Icon, type IconName } from './Icons';
import type { BrainMode } from './CurriculumPanel';

interface ProblemPaneProps {
  lesson: Lesson;
  realmName?: string;
  goals?: GoalResult[];
  stats: { bestStars: number; attempts: number };
  scratchMode?: boolean;
  hintsUsed?: number;
  brainMode?: BrainMode;
  phase?: 'study' | 'build';
  onPhaseChange?: (phase: 'study' | 'build') => void;
  report: ValidationReport | null;
  onRecordHint?: (tier: number) => void;
  onMarkStudy?: () => void;
}

const SESSION_HINTS_KEY = 'pyodyssey_session_hints';

function getSessionHintTier(lessonId: string): number {
  try {
    const raw = sessionStorage.getItem(SESSION_HINTS_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const tier = parsed[lessonId];
    return typeof tier === 'number' && tier >= 0 && tier <= 3 ? tier : 0;
  } catch {
    return 0;
  }
}

function setSessionHintTier(lessonId: string, tier: number): void {
  try {
    const raw = sessionStorage.getItem(SESSION_HINTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    parsed[lessonId] = tier;
    sessionStorage.setItem(SESSION_HINTS_KEY, JSON.stringify(parsed));
  } catch {}
}

interface ExampleData {
  call: string;
  result: string;
}

function getExample(lesson: Lesson): ExampleData | null {
  if (lesson.example) {
    return lesson.example;
  }

  const fnName =
    lesson.entrypoint ||
    /def\s+([A-Za-z0-9_]+)\s*\(/.exec(lesson.starter || lesson.solution || '')?.[1] ||
    /\b(?:function|call|write)\s+([A-Za-z0-9_]+)\s*\(/.exec(lesson.prompt || '')?.[1];

  const firstTest = lesson.tests?.find((t) => !t.hidden);

  if (fnName) {
    const args = firstTest?.args;
    const argsStr = args && args.length > 0 ? args.map((a: unknown) => JSON.stringify(a)).join(', ') : '';
    const call = `${fnName}(${argsStr})`;
    const rawResult =
      firstTest?.expected !== undefined
        ? JSON.stringify(firstTest.expected)
        : firstTest?.expectedOutput
          ? JSON.stringify(firstTest.expectedOutput)
          : JSON.stringify(lesson.expectedOutput);
    return { call, result: rawResult };
  }

  const promptMatch = /(?:Examples?:\s*)([^\n->]+)\s*->\s*([^\n.]+)/i.exec(lesson.prompt || '');
  if (promptMatch) {
    return {
      call: promptMatch[1].trim(),
      result: promptMatch[2].trim(),
    };
  }

  if (firstTest?.expectedOutput || lesson.expectedOutput) {
    const cleanOutput = (firstTest?.expectedOutput || lesson.expectedOutput).trim();
    return {
      call: 'print(...)',
      result: JSON.stringify(cleanOutput),
    };
  }

  return null;
}

function getStatementAndTask(lesson: Lesson): { statement: string; task: string | null } {
  if (lesson.statement) {
    return {
      statement: lesson.statement,
      task: lesson.task ?? null,
    };
  }

  const prompt = lesson.prompt || '';
  const withoutExamples = prompt.replace(/\bExamples?:\s*.*?(?:\.|$)/i, '').trim();
  const sentences = withoutExamples.split(/(?<=\.)\s+/).filter(Boolean);

  if (sentences.length <= 1) {
    return {
      statement: prompt,
      task: null,
    };
  }

  return {
    statement: sentences[0],
    task: sentences.slice(1).join(' '),
  };
}

export function ProblemPane({
  lesson,
  realmName = 'Campaign',
  goals = [],
  stats,
  scratchMode = false,
  brainMode = 'toybox',
  phase = 'build',
  report,
  onRecordHint,
  onMarkStudy,
  onPhaseChange,
}: ProblemPaneProps) {
  const [revealedTier, setRevealedTier] = useState<number>(() => getSessionHintTier(lesson.id));
  const [showPredict, setShowPredict] = useState(false);
  const [predictAnswer, setPredictAnswer] = useState('');
  const [predictFeedback, setPredictFeedback] = useState<'idle' | 'wrong' | 'right'>('idle');
  const [hoodOpen, setHoodOpen] = useState<boolean>(brainMode === 'hood');

  useEffect(() => {
    setRevealedTier(getSessionHintTier(lesson.id));
    setShowPredict(false);
    setPredictAnswer('');
    setPredictFeedback('idle');
    setHoodOpen(brainMode === 'hood');
  }, [lesson.id, brainMode]);

  const pq = lesson.predictQuestion;
  const isSolved = (stats.bestStars ?? 0) > 0 || (report?.passed ?? false);

  const hints = [
    { label: 'Concept', text: lesson.tieredHints?.concept ?? lesson.toybox?.[0] ?? '', isCode: false },
    { label: 'Approach', text: lesson.tieredHints?.approach ?? lesson.hint ?? '', isCode: false },
    {
      label: 'Starter skeleton',
      text: lesson.tieredHints?.skeleton ?? lesson.starter ?? '',
      isCode: true,
    },
  ].filter((h) => Boolean(h.text));

  const totalHints = hints.length || 3;
  const activeHint = revealedTier > 0 ? hints[revealedTier - 1] ?? null : null;
  const passedGoals = goals.filter((g) => g.passed).length;

  const handleShowHint = () => {
    if (revealedTier < totalHints) {
      const nextTier = revealedTier + 1;
      setRevealedTier(nextTier);
      setSessionHintTier(lesson.id, nextTier);
      onRecordHint?.(nextTier);
    }
  };

  const handleCheckPredict = (candidate?: string) => {
    const val = candidate !== undefined ? candidate : predictAnswer;
    if (!val.trim()) return;
    const expected = pq ? normalizeOutput(pq.answer) : normalizeOutput(lesson.expectedOutput);
    if (normalizeOutput(val) === expected) {
      setPredictFeedback('right');
      onMarkStudy?.();
    } else {
      setPredictFeedback('wrong');
    }
  };

  const difficultyLabel =
    lesson.difficulty <= 1 ? 'Easy' : lesson.difficulty <= 3 ? 'Medium' : 'Hard';

  const example = getExample(lesson);
  const { statement, task } = getStatementAndTask(lesson);

  return (
    <div className="problem-pane">
      <div className="problem-header">
        <div className="problem-realm-eyebrow">
          <span>
            {lesson.id === 'sandbox'
              ? 'Sandbox · Free Play'
              : `Realm ${lesson.realmId} · ${realmName}`}
          </span>
          {lesson.xp > 0 ? <span className="problem-xp-tag">+{lesson.xp} XP</span> : null}
        </div>

        <div className="problem-identity">
          <div className="problem-medallion" aria-hidden="true">
            <Icon name={(lesson.icon as IconName) || 'code'} size={20} />
          </div>
          <div className="problem-title-stack">
            <div className="problem-title-row">
              <h1 className="problem-title" data-testid="problem-title">{lesson.title}</h1>
              {isSolved ? (
                <span className="problem-solved-badge" data-testid="solved-badge">
                  <Icon name="check" size={12} />
                  Solved
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="problem-meta-pills">
          <span className="pill" translate="no">{lesson.chip || 'Python'}</span>
          <span className="pill">{difficultyLabel}</span>
          {lesson.minutes > 0 ? <span className="pill">{lesson.minutes}&nbsp;min</span> : null}
          {scratchMode ? <span className="pill pill-accent">From scratch</span> : null}
        </div>
      </div>

      {/* Concept card: the teaching text, shown before the test */}
      {lesson.id !== 'sandbox' && lesson.toybox.length > 0 ? (
        <section className="concept-card" aria-labelledby="concept-heading">
          <div className="concept-head">
            <span className="concept-eyebrow" id="concept-heading">Concept</span>
            {lesson.underHood.length > 0 ? (
              <button
                type="button"
                className="concept-toggle"
                aria-expanded={hoodOpen}
                aria-controls="concept-detail"
                onClick={() => setHoodOpen((open) => !open)}
              >
                <span>{hoodOpen ? 'Hide detail' : 'Under the hood'}</span>
                <Icon name={hoodOpen ? 'chevron-down' : 'chevron-right'} size={12} />
              </button>
            ) : null}
          </div>

          <ul className="concept-points">
            {lesson.toybox.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          {hoodOpen ? (
            <div className="concept-detail" id="concept-detail">
              {lesson.underHood.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          ) : null}

          {phase === 'study' && onPhaseChange ? (
            <button
              type="button"
              className="btn btn-primary concept-start"
              onClick={() => onPhaseChange('build')}
            >
              <span>Start building</span>
              <Icon name="arrow-right" size={13} />
            </button>
          ) : null}
        </section>
      ) : null}

      {/* Live Checkpoints Card */}
      {goals.length > 0 ? (
        <div className="goals-card" aria-label="Mission checkpoints">
          <div className="goals-header">
            <span className="goals-title">
              <Icon name="target" size={13} />
              <span>Mission checkpoints</span>
            </span>
            <span className={`goals-count ${passedGoals === goals.length ? 'all-done' : ''}`}>
              {passedGoals}/{goals.length} matched
            </span>
          </div>
          <div className="goals-list">
            {goals.map((goal) => (
              <div key={goal.id} className={`goal-item ${goal.passed ? 'passed' : ''}`}>
                <span className="goal-check" aria-hidden="true">
                  <Icon name="check" size={11} />
                </span>
                <span>{goal.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Interactive Predict Step */}
      {pq && !showPredict && (
        <div className="predict-section">
          <button
            type="button"
            className="predict-trigger"
            onClick={() => setShowPredict(true)}
          >
            <span className="predict-trigger-left">
              <Icon name="eye" size={14} />
              <span>Predict output check (optional)</span>
            </span>
            <span className="predict-trigger-tag">Warm-up</span>
          </button>
        </div>
      )}

      {pq && showPredict && (
        <div className="predict-card">
          <div className="predict-header">
            <span className="predict-label">
              <Icon name="eye" size={13} />
              Predict output
            </span>
            <button
              type="button"
              className="btn btn-quiet predict-skip-btn"
              onClick={() => setShowPredict(false)}
            >
              Hide
            </button>
          </div>

          <pre className="predict-snippet" translate="no">
            <code>{pq.codeSnippet}</code>
          </pre>

          <p className="predict-question">{pq.question}</p>

          {pq.options && pq.options.length > 0 ? (
            <div className="predict-options" data-testid="predict-options">
              {pq.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`btn predict-option-btn ${predictAnswer === opt ? 'btn-solid' : 'btn-outlined'}`}
                  onClick={() => {
                    setPredictAnswer(opt);
                    handleCheckPredict(opt);
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <div className="predict-input-row">
              <input
                type="text"
                className="predict-input"
                value={predictAnswer}
                onChange={(e) => setPredictAnswer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCheckPredict()}
                placeholder="Expected terminal output…"
                aria-label="Predicted output"
                spellCheck={false}
                autoComplete="off"
              />
              <button
                type="button"
                className="btn btn-outlined"
                onClick={() => handleCheckPredict()}
              >
                Check
              </button>
            </div>
          )}

          {predictFeedback === 'right' ? (
            <p className="predict-feedback right" role="status">
              <Icon name="check" size={14} />
              Correct prediction.
            </p>
          ) : predictFeedback === 'wrong' ? (
            <p className="predict-feedback wrong" role="status">
              Output does not match. Trace each line and try again.
            </p>
          ) : null}

          {predictFeedback !== 'idle' && pq.explanation ? (
            <p className="predict-explanation">{pq.explanation}</p>
          ) : null}
        </div>
      )}

      <p className="problem-statement">{statement}</p>

      {example ? (
        <div className="example-box">
          <div className="example-box-header">
            <span>Example I/O</span>
            <span>Python 3.12</span>
          </div>
          <div className="example-io-grid">
            <code translate="no">{example.call}</code>
            <div className="example-expected">
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="example-arrow-svg"
              >
                <path d="M3 4v6a2 2 0 0 0 2 2h7M9 9l3 3-3 3" />
              </svg>
              <span className="example-result" translate="no">{example.result}</span>
            </div>
          </div>
        </div>
      ) : null}

      {task ? <p className="problem-task">{task}</p> : null}

      {/* Hint Ladder Footer */}
      <div className="hint-footer">
        <div className="hint-footer-bar">
          <div className="hint-status-group">
            <div className="hint-pips" aria-hidden="true">
              {Array.from({ length: totalHints }).map((_, idx) => (
                <span key={idx} className={`hint-pip ${idx < revealedTier ? 'filled' : ''}`} />
              ))}
            </div>
            <span className="hint-status-text">
              {revealedTier === 0
                ? `Hint 1 of ${totalHints} available`
                : `Hint ${revealedTier} of ${totalHints}`}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={handleShowHint}
            disabled={revealedTier >= totalHints}
          >
            {revealedTier === 0
              ? 'Show hint'
              : revealedTier >= totalHints
                ? 'All hints shown'
                : 'Show next hint'}
          </button>
        </div>

        {activeHint ? (
          <div className="hint-box" role="region" aria-label={`Hint ${revealedTier}: ${activeHint.label}`}>
            <span className="hint-tier-label">
              Hint {revealedTier} · {activeHint.label}
            </span>
            {activeHint.isCode || activeHint.text.includes('\n') ? (
              <pre className="hint-code-block" translate="no">
                <code>{activeHint.text}</code>
              </pre>
            ) : (
              <span>{activeHint.text}</span>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
