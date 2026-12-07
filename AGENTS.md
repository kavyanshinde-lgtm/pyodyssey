# PyOdyssey

Python learning and self-testing website.

## Stack
- React 19 + TypeScript, built with Vite
- Python runs in the browser via Pyodide inside a Web Worker
- Custom CSS design system (no CSS frameworks)
- Tests: Vitest (564 tests). Playwright is for UI checks only.

## Commands
- Dev server: npm run dev
- Tests: npm test

## Rules
- Work on the agent-fixes branch only. Never touch main.
- Run the Vitest tests after every change. Fix anything you break.
- Don't change the grading engine, AST validator, or sandbox without running tests first.
- Use the existing CSS variables. Don't add new frameworks or libraries.
- Don't rewrite things that already work.
- Make small changes. Fix one thing at a time.