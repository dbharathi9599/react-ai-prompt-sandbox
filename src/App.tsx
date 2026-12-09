import React, { useEffect, useMemo, useState } from 'react';
import { PromptEditor } from './components/PromptEditor';
import { calculateCost, estimateTokens, MODELS } from './utils/tokenEstimator';

interface SavedRun {
  id: string;
  title: string;
  modelId: string;
  systemA: string;
  userA: string;
  systemB: string;
  userB: string;
  expectedOutputTokens: number;
  savedAt: string;
}

const PRESETS = [
  {
    name: 'Strict Code Review',
    system: 'You are a senior frontend engineer reviewing React + TypeScript pull requests. Report only concrete bugs, accessibility gaps, and fixes in a Markdown table.',
    user: 'Review this component for state bugs, missing ARIA attributes, and edge-case crashes:\n\n[Paste code snippet]',
  },
  {
    name: 'Resume Bullet Rewriter',
    system: 'Rewrite technical project bullets using strong action verbs and measurable outcomes without inventing fake metrics.',
    user: 'Original bullet: Built a resume analyzer website using React and FastAPI that checks keywords.',
  },
  {
    name: 'API Bug Triage',
    system: 'Diagnose the root cause of the HTTP error step-by-step and output a minimal reproducible fix.',
    user: 'Endpoint POST /analyze returns 500 Internal Server Error when job_desc is whitespace-only.',
  },
];

const STORAGE_KEY = 'ai_prompt_sandbox_runs_v1';

export default function App() {
  const [selectedModelId, setSelectedModelId] = useState(MODELS[0].id);
  const [expectedOutputTokens, setExpectedOutputTokens] = useState(400);
  const [compareMode, setCompareMode] = useState(true);

  const [systemA, setSystemA] = useState(PRESETS[0].system);
  const [userA, setUserA] = useState(PRESETS[0].user);

  const [systemB, setSystemB] = useState('Review my React code and tell me if anything is wrong.');
  const [userB, setUserB] = useState('Check this component:\n\n[Paste code snippet]');

  const [savedRuns, setSavedRuns] = useState<SavedRun[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedRun[]) : [];
    } catch {
      return [];
    }
  });
  const [runTitle, setRunTitle] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRuns));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedRuns]);

  const model = useMemo(
    () => MODELS.find((m) => m.id === selectedModelId) ?? MODELS[0],
    [selectedModelId]
  );

  const statsA = useMemo(() => {
    const combined = `${systemA}\n${userA}`;
    const tokens = estimateTokens(combined);
    const words = combined.trim() ? combined.trim().split(/\s+/).length : 0;
    const cost = calculateCost(tokens, expectedOutputTokens, model);
    return { tokens, words, chars: combined.length, cost };
  }, [systemA, userA, expectedOutputTokens, model]);

  const statsB = useMemo(() => {
    const combined = `${systemB}\n${userB}`;
    const tokens = estimateTokens(combined);
    const words = combined.trim() ? combined.trim().split(/\s+/).length : 0;
    const cost = calculateCost(tokens, expectedOutputTokens, model);
    return { tokens, words, chars: combined.length, cost };
  }, [systemB, userB, expectedOutputTokens, model]);

  const handleSaveRun = (e: React.FormEvent) => {
    e.preventDefault();
    const label = runTitle.trim() || `Prompt Comparison #${savedRuns.length + 1}`;
    const entry: SavedRun = {
      id: crypto.randomUUID(),
      title: label,
      modelId: selectedModelId,
      systemA,
      userA,
      systemB,
      userB,
      expectedOutputTokens,
      savedAt: new Date().toLocaleString(),
    };
    setSavedRuns([entry, ...savedRuns]);
    setRunTitle('');
  };

  const handleExportMarkdown = () => {
    const md = [
      `# Prompt Comparison Export (${model.name})`,
      `- **Expected Output Tokens:** ${expectedOutputTokens}`,
      `- **Variant A Tokens:** ${statsA.tokens} ($${statsA.cost.totalCost.toFixed(6)} / run)`,
      `- **Variant B Tokens:** ${statsB.tokens} ($${statsB.cost.totalCost.toFixed(6)} / run)`,
      `\n## Variant A (Structured)\n**System:** ${systemA}\n\n**User:**\n${userA}`,
      `\n## Variant B (Baseline)\n**System:** ${systemB}\n\n**User:**\n${userB}`,
    ].join('\n');
    navigator.clipboard.writeText(md);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white py-5 px-6 shadow">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">AI Prompt &amp; Token Cost Sandbox</h1>
            <p className="text-xs text-slate-300">
              Compare prompt variants, inspect subword token estimates, and calculate per-1,000-run API costs
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="model-select" className="text-xs text-slate-300">
              Target Model:
            </label>
            <select
              id="model-select"
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.provider})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setCompareMode((prev) => !prev)}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-2 rounded-lg"
            >
              {compareMode ? 'Single Editor View' : 'Side-by-Side A/B View'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Load Preset into Variant A:</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setSystemA(preset.system);
                  setUserA(preset.user);
                }}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-md font-medium"
              >
                {preset.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="output-tokens" className="text-xs font-medium text-slate-700">
              Expected Output Tokens:
            </label>
            <input
              id="output-tokens"
              type="number"
              min={0}
              max={32000}
              step={50}
              value={expectedOutputTokens}
              onChange={(e) => setExpectedOutputTokens(Math.max(0, Number(e.target.value)))}
              className="w-24 border border-slate-300 rounded-md px-2 py-1 text-sm"
            />
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-md font-medium"
            >
              {copiedNotice ? 'Copied Markdown!' : 'Copy Markdown Report'}
            </button>
          </div>
        </div>

        <div className={compareMode ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : 'space-y-6'}>
          <div className="space-y-4">
            <PromptEditor
              label="Variant A (Engineered Prompt)"
              systemPrompt={systemA}
              userPrompt={userA}
              onSystemChange={setSystemA}
              onUserChange={setUserA}
              tokenCount={statsA.tokens}
              wordCount={statsA.words}
              charCount={statsA.chars}
            />
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm flex justify-between items-center">
              <div>
                <p className="font-semibold text-emerald-950">Variant A Cost ({model.name})</p>
                <p className="text-xs text-emerald-800">
                  Single run: ${statsA.cost.totalCost.toFixed(6)} &bull; 1,000 runs: ${(statsA.cost.totalCost * 1000).toFixed(2)}
                </p>
              </div>
              <span className="text-xs font-mono bg-white px-2.5 py-1 rounded border border-emerald-200 text-emerald-900">
                Context: {model.contextWindow}
              </span>
            </div>
          </div>

          {compareMode && (
            <div className="space-y-4">
              <PromptEditor
                label="Variant B (Baseline Prompt)"
                systemPrompt={systemB}
                userPrompt={userB}
                onSystemChange={setSystemB}
                onUserChange={setUserB}
                tokenCount={statsB.tokens}
                wordCount={statsB.words}
                charCount={statsB.chars}
              />
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm flex justify-between items-center">
                <div>
                  <p className="font-semibold text-amber-950">Variant B Cost ({model.name})</p>
                  <p className="text-xs text-amber-900">
                    Single run: ${statsB.cost.totalCost.toFixed(6)} &bull; 1,000 runs: ${(statsB.cost.totalCost * 1000).toFixed(2)}
                  </p>
                </div>
                <span className="text-xs font-mono bg-white px-2.5 py-1 rounded border border-amber-200 text-amber-900">
                  Delta: {statsA.tokens - statsB.tokens >= 0 ? `+${statsA.tokens - statsB.tokens}` : statsA.tokens - statsB.tokens} tokens
                </span>
              </div>
            </div>
          )}
        </div>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900">Saved Prompt Snapshots (Local Browser Storage)</h2>
            <form onSubmit={handleSaveRun} className="flex gap-2">
              <input
                type="text"
                value={runTitle}
                onChange={(e) => setRunTitle(e.target.value)}
                placeholder="Snapshot label (e.g. v2 with few-shot)"
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
              >
                Save Snapshot
              </button>
            </form>
          </div>

          {savedRuns.length === 0 ? (
            <p className="text-xs text-slate-500">No saved snapshots yet. Save a comparison above to reload it anytime.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {savedRuns.map((run) => (
                <li key={run.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-slate-900">{run.title}</span>
                    <span className="text-xs text-slate-500 ml-2">({run.modelId} &bull; {run.savedAt})</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModelId(run.modelId);
                        setSystemA(run.systemA);
                        setUserA(run.userA);
                        setSystemB(run.systemB);
                        setUserB(run.userB);
                        setExpectedOutputTokens(run.expectedOutputTokens);
                      }}
                      className="text-xs text-blue-600 hover:underline font-medium"
                    >
                      Load into Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setSavedRuns(savedRuns.filter((item) => item.id !== run.id))}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
