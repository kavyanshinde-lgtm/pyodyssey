import { beforeAll, describe, expect, it } from 'vitest';
import path from 'node:path';
import { defaultSave, recordLessonRunStart, type SaveData } from '../src/storage/save';
import { calculateNextReview } from '../src/engine/spacedRepetition';
import { ALL_LESSONS, REALMS } from '../src/data/curriculum/index';
import { buildGradeConfig } from '../src/engine/grader';
import { PYTHON_GRADER_SCRIPT } from '../src/engine/graderPython';
import type { GradeResult } from '../src/engine/types';

describe('Audit Fixes: Group 1 - Review Schedule', () => {
  it('schedule fields survive run start and interval advances on subsequent completion', () => {
    const today = new Date('2026-03-01T10:00:00.000Z');
    const day2 = new Date('2026-03-02T10:00:00.000Z');

    // Lesson solved once with 0 hints -> interval: 1, repetitions: 1
    const r1 = calculateNextReview(undefined, true, 0, today);
    const save: SaveData = {
      ...defaultSave(),
      lessons: {
        'r1-1': {
          stars: 3,
          bestStars: 3,
          code: 'print("hello")',
          completedAt: today.toISOString(),
          attempts: 1,
          bestLines: 1,
          hintsUsed: 0,
          interval: r1.interval, // 1
          repetitions: r1.repetitions, // 1
          nextReviewDate: r1.nextReviewDate, // 2026-03-02
          lastReviewedDate: r1.lastReviewedDate, // 2026-03-01
          scratchSolved: true,
          predictSolved: true,
        },
      },
    };

    // User runs the lesson again (handleRun start)
    const afterRunStart = recordLessonRunStart(save, 'r1-1', 'print("hello again")', 1);
    const progressAfterStart = afterRunStart.lessons['r1-1'];

    // All schedule and solved fields MUST survive handleRun
    expect(progressAfterStart.interval).toBe(1);
    expect(progressAfterStart.repetitions).toBe(1);
    expect(progressAfterStart.nextReviewDate).toBe('2026-03-02');
    expect(progressAfterStart.lastReviewedDate).toBe('2026-03-01');
    expect(progressAfterStart.scratchSolved).toBe(true);
    expect(progressAfterStart.predictSolved).toBe(true);

    // When the second run completes with 0 hints, interval must advance 1 -> 3
    const r2 = calculateNextReview(progressAfterStart, true, 0, day2);
    expect(r2.interval).toBe(3);
    expect(r2.repetitions).toBe(2);
  });
});

describe('Audit Fixes: Group 2 - Hint Ladder', () => {
  let pyodide: any;

  beforeAll(async () => {
    const { loadPyodide } = await import('pyodide');
    const indexURL = `${path.resolve('node_modules/pyodide')}${path.sep}`;
    pyodide = await loadPyodide({ indexURL });
    await pyodide.runPythonAsync(PYTHON_GRADER_SCRIPT);
  }, 120_000);

  it('skeleton defines the required entrypoint for all lessons with tiered hints', () => {
    const missing: string[] = [];

    for (const lesson of ALL_LESSONS) {
      if (!lesson.tieredHints) continue;
      const entrypoints = lesson.entrypoint
        ? [lesson.entrypoint]
        : Array.from(new Set(lesson.tests?.map((t) => t.entrypoint).filter(Boolean) as string[]));
      if (entrypoints.length === 0) continue;

      const skeleton = lesson.tieredHints.skeleton;
      for (const ep of entrypoints) {
        const regex = new RegExp(`\\bdef\\s+${ep}\\b`);
        if (!regex.test(skeleton)) {
          missing.push(`${lesson.id}: skeleton does not define def ${ep}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it('solution passes the real grader for all lessons with tiered hints', async () => {
    const failures: string[] = [];

    for (const lesson of ALL_LESSONS) {
      if (!lesson.tieredHints) continue;
      const solutionCode = lesson.tieredHints.solution ?? lesson.solution;
      const config = buildGradeConfig(lesson);
      pyodide.globals.set('__test_source', solutionCode);
      pyodide.globals.set('__test_config_json', JSON.stringify(config));
      const raw = (await pyodide.runPythonAsync(
        '__pyodyssey_grade_code(__test_source, __test_config_json)',
      )) as string;
      const res = JSON.parse(raw) as GradeResult;

      if (!res.ok) {
        const testFailures = res.testResults?.filter((t) => !t.passed).map((t) => `${t.id}: ${t.error?.message || t.actualDisplay}`) || [];
        const constructFailures = res.constructResults?.filter((c) => !c.passed).map((c) => c.label) || [];
        failures.push(`${lesson.id}: [tests: ${testFailures.join(', ')}] [constructs: ${constructFailures.join(', ')}]`);
      }
    }

    expect(failures).toEqual([]);
  }, 120_000);

  it('approach tier contains no solution line', () => {
    const violations: string[] = [];

    for (const lesson of ALL_LESSONS) {
      if (!lesson.tieredHints?.approach) continue;
      const approach = lesson.tieredHints.approach.trim();
      const sol = (lesson.tieredHints.solution ?? lesson.solution).trim();
      const solLines = sol
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 10 && !l.startsWith('#') && !l.startsWith('"""') && !l.startsWith("'''"));

      for (const line of solLines) {
        if (approach.includes(line)) {
          violations.push(`${lesson.id}: approach contains solution line: "${line}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});

describe('Audit Fixes: Group 3 - X-Ray', () => {
  it('removes xrayOpen, copyHint, and X-Ray matrix toast from App.tsx, pointing to Show hint', async () => {
    const fs = await import('node:fs');
    const appTsx = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    expect(appTsx).not.toContain('xrayOpen');
    expect(appTsx).not.toContain('copyHint');
    expect(appTsx).not.toContain('check the X-Ray matrix');
    expect(appTsx).toContain('Show hint');
  });

  it('deletes lesson.xray data across all lessons', () => {
    for (const lesson of ALL_LESSONS) {
      expect((lesson as any).xray).toBeUndefined();
    }
  });
});

describe('Audit Fixes: Group 4 - Demo', () => {
  it('handleDemo is deleted and study-mode copy has no "watch the example"', async () => {
    const fs = await import('node:fs');
    const appTsx = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    expect(appTsx).not.toContain('handleDemo');
    expect(appTsx).not.toContain('watch the example');
  });
});

describe('Audit Fixes: Group 5 - Predict', () => {
  it('r1-3 asks about printed output and r1-6 snippet calls input()', () => {
    const r1_3 = ALL_LESSONS.find((l) => l.id === 'r1-3');
    expect(r1_3?.predictQuestion).toBeDefined();
    expect(r1_3!.predictQuestion!.question).not.toContain('Does calling .upper() modify');
    expect(r1_3!.predictQuestion!.question.toLowerCase()).toMatch(/print|output/);
    expect(r1_3!.predictQuestion!.answer).toBe('hello');

    const r1_6 = ALL_LESSONS.find((l) => l.id === 'r1-6');
    expect(r1_6?.predictQuestion).toBeDefined();
    expect(r1_6!.predictQuestion!.codeSnippet).toContain('input(');
  });

  it('ProblemPane renders options and displays explanation after answering', async () => {
    const fs = await import('node:fs');
    const paneCode = fs.readFileSync(path.resolve('src/components/ProblemPane.tsx'), 'utf-8');
    expect(paneCode).toContain('pq.options');
    expect(paneCode).toContain('pq.explanation');
    expect(paneCode).toContain('predictFeedback');
  });
});

describe('Audit Fixes: Group 6 - Ctrl+Enter', () => {
  it('Ctrl+Enter is handled once globally without duplicate trigger in CodeEditor', async () => {
    const fs = await import('node:fs');
    const codeEditorSrc = fs.readFileSync(path.resolve('src/components/CodeEditor.tsx'), 'utf-8');
    const appTsx = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');

    // App.tsx window listener handles Ctrl+Enter
    expect(appTsx).toContain("e.key === 'Enter' && (e.ctrlKey || e.metaKey)");

    // CodeEditor must NOT trigger onRun to prevent running twice
    const onRunMatches = codeEditorSrc.match(/onRun\?\.\(\)/g) || [];
    expect(onRunMatches.length).toBe(0);
  });
});

describe('Audit Fixes: Group 7 - Locks', () => {
  it('realm unlock thresholds are consistent with real cumulative XP', () => {
    let runningTotal = 0;
    expect(REALMS[0].unlockXp).toBe(0);

    for (let i = 1; i < REALMS.length; i++) {
      const priorRealmTotal = REALMS[i - 1].lessons.reduce((sum, l) => sum + (l.xp || 0), 0);
      runningTotal += priorRealmTotal;

      const current = REALMS[i];
      const prev = REALMS[i - 1];

      // Thresholds must strictly increase
      expect(current.unlockXp).toBeGreaterThan(prev.unlockXp);

      // Threshold must be reachable by completing prior realms
      expect(current.unlockXp).toBeLessThanOrEqual(runningTotal);
    }

    // Realm 2 must require at least 500 XP (not old 250) and Realm 8 at least 5000 XP (not old 4200)
    expect(REALMS[1].unlockXp).toBeGreaterThanOrEqual(500);
    expect(REALMS[7].unlockXp).toBeGreaterThanOrEqual(5000);
  });

  it('CurriculumPanel enforces locks with disabled buttons and skip-ahead confirmation', async () => {
    const fs = await import('node:fs');
    const panelSrc = fs.readFileSync(path.resolve('src/components/CurriculumPanel.tsx'), 'utf-8');

    // Button should be disabled when not unlocked
    expect(panelSrc).toContain('disabled={!isUnlocked}');

    // Skip ahead option with confirmation should be present
    expect(panelSrc.toLowerCase()).toContain('skip ahead');
    expect(panelSrc).toContain('confirm');
  });
});

describe('Audit Fixes: Group 8 - Cleanup', () => {
  it('no emoji in sandbox.ts, realm5.ts and App.tsx', async () => {
    const fs = await import('node:fs');
    const emojiRegex = /\p{Extended_Pictographic}/u;
    const files = ['src/data/sandbox.ts', 'src/data/curriculum/realm5.ts', 'src/App.tsx'];

    for (const f of files) {
      const content = fs.readFileSync(path.resolve(f), 'utf-8');
      const lines = content.split('\n');
      const offending = lines.filter((l) => emojiRegex.test(l)).map((l) => l.trim());
      expect(offending, `Found emoji in ${f}`).toEqual([]);
    }
  });

  it('registers service worker only in production and derives cache name from build hash', async () => {
    const fs = await import('node:fs');
    const appTsx = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    const viteConfig = fs.readFileSync(path.resolve('vite.config.ts'), 'utf-8');

    expect(appTsx).toContain('import.meta.env.PROD');
    expect(viteConfig).toMatch(/(?:createHash|buildHash)[\s\S]*CACHE_NAME/);
  });

  it('r4-2 has pure: true and rejects mutating solutions in real grader', async () => {
    const r4_2 = ALL_LESSONS.find((l) => l.id === 'r4-2');
    expect(r4_2?.pure).toBe(true);

    const mutatingCode = `def take_alternates(items: list) -> list:
    if items:
        items.pop()
    return items[1:4:2]

nums = [10, 20, 30, 40, 50]
print(nums[1:4:2])
`;
    const config = buildGradeConfig(r4_2!);
    const { loadPyodide } = await import('pyodide');
    const indexURL = `${path.resolve('node_modules/pyodide')}${path.sep}`;
    const py = await loadPyodide({ indexURL });
    await py.runPythonAsync(PYTHON_GRADER_SCRIPT);
    py.globals.set('__test_source', mutatingCode);
    py.globals.set('__test_config_json', JSON.stringify(config));
    const raw = (await py.runPythonAsync(
      '__pyodyssey_grade_code(__test_source, __test_config_json)',
    )) as string;
    const res = JSON.parse(raw) as GradeResult;

    // Mutating solution MUST fail the purity check
    expect(res.ok).toBe(false);
  });
});

describe('Audit Fixes: Group 9 - Secrets', () => {
  it('.gitignore contains openrouterapi.txt, angelapi.txt, .env*, *.key and *.zip', async () => {
    const fs = await import('node:fs');
    const gitignore = fs.readFileSync(path.resolve('.gitignore'), 'utf-8');
    expect(gitignore).toContain('openrouterapi.txt');
    expect(gitignore).toContain('angelapi.txt');
    expect(gitignore).toContain('.env*');
    expect(gitignore).toContain('*.key');
    expect(gitignore).toContain('*.zip');
  });
});









