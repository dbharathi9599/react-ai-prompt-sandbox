# AI Prompt & Token Cost Sandbox

An interactive React + TypeScript + Tailwind CSS frontend application for comparing prompt variants side-by-side, estimating subword token counts, calculating per-run and 1,000-run API costs across Claude Sonnet 4, GPT-4o, and Gemini 2.5 Pro, and saving prompt snapshots locally.

Built for the **Week 3: React App Development with AI** assignment in the Frontend AI Engineering track.

## Features
- **Side-by-Side A/B Prompt Editor:** Compare an engineered prompt (Variant A) against a baseline prompt (Variant B) with live token, word, and character counters.
- **Multi-Model Cost Calculator:** Switch between Claude Sonnet 4, GPT-4o, and Gemini 2.5 Pro to inspect single-run and 1,000-run cost projections.
- **One-Click Prompt Presets:** Load structured templates for Strict Code Review, Resume Bullet Rewriter, and API Bug Triage.
- **Local Snapshot Persistence & Markdown Export:** Save prompt iterations in `localStorage` and export a formatted Markdown report to clipboard.

## Prompts Used During Development

### Prompt 1 — Initial Project Scaffold & Layout
> "Create a React + TypeScript + Tailwind CSS single-page app for an AI Prompt & Token Cost Sandbox. Include a system prompt textarea, a user prompt textarea, a model dropdown for Claude Sonnet 4, GPT-4o, and Gemini 2.5 Pro with per-1M token pricing, and live character, word, and token counters."

### Prompt 2 — Side-by-Side A/B Comparison & Presets
> "Add a toggleable side-by-side comparison mode so I can compare Variant A (engineered prompt) against Variant B (baseline prompt), show the token difference between them, and add 3 one-click preset templates (Strict Code Review, Resume Bullet Rewriter, API Bug Triage)."

### Prompt 3 — Local Persistence & Markdown Export
> "Add a Saved Prompt Snapshots section backed by `localStorage` where users can label and save their current A/B prompts and reload them later, plus a 'Copy Markdown Report' button that formats both variants and their token costs into Markdown."

## How AI Assisted Throughout Implementation
- **Rapid UI Scaffolding:** AI generated the initial Tailwind CSS grid layout, responsive header bar, and pricing cards in minutes, letting me focus on refining the prompt engineering workflow rather than writing boilerplate CSS.
- **State & Derived Metrics:** Using `useMemo` for token and cost recalculations kept typing responsive even when pasting multi-paragraph prompts into both editors simultaneously.
- **TypeScript Interfaces:** AI helped structure clean TypeScript types (`ModelPricing`, `SavedRun`, `PromptEditorProps`) so props and `localStorage` payloads stayed type-safe.

## Manual Improvements, Corrections & Refactoring

After reviewing the AI-generated code, I made four concrete improvements by hand:

1. **Replaced Naive `text.length / 4` Token Math (`src/utils/tokenEstimator.ts`):**
   - *What AI generated:* `Math.ceil(text.length / 4)`, which counted trailing spaces as tokens and underestimated punctuation-heavy code snippets.
   - *Manual fix:* Wrote `estimateTokens()` using regex word/punctuation boundary matching (`trimmed.match(/\w+|[^\w\s]/g)`) with an empty-string guard (`if (!trimmed) return 0`).
2. **Extracted a Reusable `PromptEditor` Component (`src/components/PromptEditor.tsx`):**
   - *What AI generated:* One 320-line monolithic `App.tsx` with duplicated textarea markup for Variant A and Variant B.
   - *Manual fix:* Extracted `PromptEditor.tsx` with dynamic `htmlFor` / `id` pairing and `aria-live="polite"` on the live token counter so screen readers announce updates cleanly.
3. **Guarded Negative Output Token Inputs & `localStorage` Errors (`src/App.tsx`):**
   - *What AI generated:* Direct `Number(e.target.value)` on the expected output tokens input (allowing negative costs when typing `-50`) and unguarded `JSON.parse(localStorage.getItem(...))`.
   - *Manual fix:* Clamped the input with `Math.max(0, Number(e.target.value))` and wrapped `localStorage` reads/writes in `try/catch` blocks so corrupted storage never crashes the app.
4. **Fixed `useEffect` Overwrite Bug on Initial Render:**
   - *What AI generated:* An empty `useState([])` followed by a load `useEffect` and a save `useEffect`, which wiped saved snapshots on first mount before reading them.
   - *Manual fix:* Switched to a lazy initializer inside `useState<SavedRun[]>(() => ...)` so stored snapshots load synchronously before the save effect runs.

## Running Locally
```bash
npm install
npm run dev
```
