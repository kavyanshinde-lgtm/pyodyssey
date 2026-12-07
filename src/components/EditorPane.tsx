import { useState, useEffect } from 'react';
import type { Lesson } from '../data/curriculum';
import type { FriendlyError, LintIssue, ValidationReport } from '../engine/linter';
import type { RunResult, TraceFrame } from '../engine/types';
import type { PlaybackState } from './VisualStage';
import { CodeEditor } from './CodeEditor';
import { Icon } from './Icons';

interface EditorPaneProps {
  lesson: Lesson;
  code: string;
  onCodeChange: (value: string, meta: { newline: boolean; deleted: boolean }) => void;
  activeLine: number | null;
  lintIssues: LintIssue[];
  report: ValidationReport | null;
  run: RunResult | null;
  frames: TraceFrame[];
  frameIndex: number;
  friendlyError: FriendlyError | null;
  visibleOutput: string;
  playback: PlaybackState;
  engineStatus: 'booting' | 'ready' | 'error';
  engineMessage: string;
  mode: 'lesson' | 'sandbox';
  attempts: number;
  onRunTests: () => void;
  onRunWithoutTests: () => void;
  onReset: () => void;
  onOpenVisualize: () => void;
  onCaretChange?: (line: number, column: number) => void;
  hasChecked?: boolean;
}

export function EditorPane({
  lesson,
  code,
  onCodeChange,
  activeLine,
  lintIssues,
  report,
  run,
  frames,
  frameIndex,
  friendlyError,
  visibleOutput,
  playback,
  mode,
  onRunTests,
  onRunWithoutTests,
  onReset,
  onOpenVisualize,
  onCaretChange,
  hasChecked,
}: EditorPaneProps) {
  const [activeTab, setActiveTab] = useState<'tests' | 'output' | 'vars'>(mode === 'sandbox' ? 'output' : 'tests');
  const [tickedCount, setTickedCount] = useState<number>(0);
  const isRunning = playback === 'running';

  useEffect(() => {
    setActiveTab(mode === 'sandbox' ? 'output' : 'tests');
  }, [mode]);

  const testResults = report?.testResults ?? [];
  // Pattern and output lessons are graded with requirement checks instead of
  // function tests, so fall back to those rows rather than showing an empty deck.
  const requirementRows = testResults.length === 0 ? report?.requirements ?? [] : [];
  const passingCount = testResults.length
    ? testResults.filter((t) => t.passed).length
    : requirementRows.filter((r) => r.passed).length;
  const totalCount = testResults.length + requirementRows.length;
  const allPassed = report?.passed && totalCount > 0;

  useEffect(() => {
    if (allPassed) {
      setTickedCount(0);
      const interval = setInterval(() => {
        setTickedCount((prev) => {
          if (prev >= totalCount) {
            clearInterval(interval);
            return prev;
          }
          return prev + 1;
        });
      }, 60);
      return () => clearInterval(interval);
    } else {
      setTickedCount(totalCount);
    }
  }, [allPassed, totalCount]);

  const currentFrame = frames.length ? frames[Math.min(frameIndex, frames.length - 1)] : null;
  const variables = Object.entries(currentFrame?.locals ?? {});
  const filename = mode === 'sandbox' ? 'sandbox.py' : `${lesson.id.replace('-', '_')}.py`;

  return (
    <div className="editor-column">
      <div className="editor-frame">
        <div className="editor-header">
          <div className="editor-file-meta">
            <Icon name="code" size={14} />
            <span className="editor-filename" translate="no">{filename}</span>
          </div>

          <div className="editor-actions">
            <button
              type="button"
              className="btn btn-quiet"
              onClick={onReset}
              aria-label="Reset code to starter"
              title="Reset code to starter"
            >
              <Icon name="reset" size={13} />
              <span className="editor-action-label-optional">Reset</span>
            </button>

            <button
              type="button"
              className="btn btn-quiet"
              onClick={onOpenVisualize}
              aria-label="Open execution visualizer"
              title="Open live execution stepper"
            >
              <Icon name="eye" size={14} />
              <span className="editor-action-label-optional">Visualize</span>
            </button>

            <button
              type="button"
              className={`btn ${mode === 'sandbox' ? 'btn-primary' : 'btn-outlined'}`}
              data-testid="run-only-button"
              onClick={onRunWithoutTests}
              disabled={isRunning}
              title="Run code without grading (Ctrl+Shift+Enter)"
            >
              {mode === 'sandbox' ? <Icon name="play" size={12} /> : null}
              <span>{mode === 'sandbox' ? (isRunning ? 'Running…' : 'Run code') : 'Run only'}</span>
            </button>

            {mode === 'lesson' ? (
              <button
                type="button"
                className="btn btn-primary"
                data-testid="run-tests-button"
                onClick={onRunTests}
                disabled={isRunning}
                title="Run test suite (Ctrl+Enter)"
              >
                <Icon name="play" size={12} />
                <span>{isRunning ? 'Running…' : 'Run tests'}</span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="editor-body-wrap">
          <CodeEditor
            value={code}
            onChange={onCodeChange}
            activeLine={activeLine}
            issues={lintIssues}
            hasChecked={hasChecked ?? Boolean(report !== null || run !== null)}
            onRun={onRunTests}
            onRunWithoutTests={onRunWithoutTests}
            onCaretChange={onCaretChange}
          />
        </div>
      </div>

      {/* Results & Output Deck */}
      <div className="tests-panel">
        <div className="tests-tabs-bar" role="tablist" aria-label="Execution results">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tests'}
            className={`tests-tab-btn ${activeTab === 'tests' ? 'active' : ''}`}
            data-testid="tests-tab-button"
            onClick={() => setActiveTab('tests')}
          >
            <span>Tests</span>
            {totalCount > 0 ? (
              <span className={`tests-tab-count ${allPassed ? 'all-pass' : 'has-fail'}`}>
                {passingCount}/{totalCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'output'}
            className={`tests-tab-btn ${activeTab === 'output' ? 'active' : ''}`}
            data-testid="output-tab-button"
            onClick={() => setActiveTab('output')}
          >
            <span>Output</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vars'}
            className={`tests-tab-btn ${activeTab === 'vars' ? 'active' : ''}`}
            data-testid="variables-tab-button"
            onClick={() => setActiveTab('vars')}
          >
            <span>Variables</span>
            {variables.length > 0 ? (
              <span className="tests-tab-count">{variables.length}</span>
            ) : null}
          </button>
        </div>

        <div className="tests-body" data-testid="tests-panel-body">
          {activeTab === 'tests' && (
            <>
              {testResults.length > 0 ? (
                testResults.map((t, idx) => {
                  const isPassing = t.passed;
                  const isTicked = allPassed ? idx < tickedCount : isPassing;
                  const callText =
                    t.description || (t.hidden ? `Hidden test ${idx + 1}` : t.inputDisplay || `test_${idx + 1}()`);
                  const expectedVal = t.expectedDisplay || '';

                  if (isPassing) {
                    return (
                      <div
                        key={t.id}
                        className="test-row test-row-pass tick-transition"
                        data-testid="test-result-row"
                        data-status="passed"
                      >
                        <div className="test-row-label">
                          <span className="test-badge-pill pass" aria-hidden="true">
                            {isTicked ? 'PASS' : 'RUN'}
                          </span>
                          <span>{callText}</span>
                        </div>
                        {expectedVal ? (
                          <span className="test-row-expected" translate="no">
                            {expectedVal}
                          </span>
                        ) : null}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={t.id}
                      className="test-row test-row-fail"
                      data-testid="test-result-row"
                      data-status="failed"
                    >
                      <div className="test-row-fail-head">
                        <div className="test-row-label">
                          <span className="test-badge-pill fail" aria-hidden="true">FAIL</span>
                          <span>{t.hidden ? `Hidden test ${idx + 1}` : callText}</span>
                        </div>
                        {expectedVal ? (
                          <span className="test-row-expected" translate="no">
                            expected {expectedVal}
                          </span>
                        ) : null}
                      </div>

                      {(t.error?.message || t.actualDisplay) && (
                        <div className="test-row-fail-hint">
                          {t.error ? t.error.message : `Received: ${t.actualDisplay}`}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : requirementRows.length > 0 ? (
                requirementRows.map((requirement, idx) => (
                  <div
                    key={`${requirement.label}-${idx}`}
                    className={`test-row ${requirement.passed ? 'test-row-pass' : 'test-row-fail'}`}
                    data-testid="test-result-row"
                    data-status={requirement.passed ? 'passed' : 'failed'}
                  >
                    <div className="test-row-label">
                      <span
                        className={`test-badge-pill ${requirement.passed ? 'pass' : 'fail'}`}
                        aria-hidden="true"
                      >
                        {requirement.passed ? 'PASS' : 'FAIL'}
                      </span>
                      <span>{requirement.label}</span>
                    </div>
                    {!requirement.passed && requirement.hint ? (
                      <div className="test-row-fail-hint">{requirement.hint}</div>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="test-empty-state">
                  {report
                    ? 'This lesson has no automated checks.'
                    : 'Press Run tests (Ctrl+Enter) to verify your solution.'}
                </div>
              )}
            </>
          )}

          {activeTab === 'output' && (
            <div className="terminal-output" translate="no">
              {visibleOutput || (run?.output ?? '') || (friendlyError ? (
                <div className="terminal-error-block">
                  <strong>{friendlyError.title}</strong>: {friendlyError.message}
                  {friendlyError.hint ? (
                    <div className="terminal-error-hint">{friendlyError.hint}</div>
                  ) : null}
                </div>
              ) : (
                <span className="terminal-empty">No standard output produced yet.</span>
              ))}
            </div>
          )}

          {activeTab === 'vars' && (
            <div className="variables-table-wrap">
              {variables.length > 0 ? (
                <table className="variables-table">
                  <thead>
                    <tr>
                      <th>Variable</th>
                      <th>Type</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variables.map(([name, val]) => (
                      <tr key={name}>
                        <td className="var-name" translate="no">{name}</td>
                        <td className="var-type" translate="no">{val.type}</td>
                        <td className="var-val" translate="no">{val.repr}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="test-empty-state">
                  Run your code to inspect local variables.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
