import React from 'react';

interface PromptEditorProps {
  label: string;
  systemPrompt: string;
  userPrompt: string;
  onSystemChange: (value: string) => void;
  onUserChange: (value: string) => void;
  tokenCount: number;
  wordCount: number;
  charCount: number;
}

export function PromptEditor({
  label,
  systemPrompt,
  userPrompt,
  onSystemChange,
  onUserChange,
  tokenCount,
  wordCount,
  charCount,
}: PromptEditorProps) {
  const sysId = `${label.toLowerCase().replace(/\s+/g, '-')}-system`;
  const userId = `${label.toLowerCase().replace(/\s+/g, '-')}-user`;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="font-semibold text-slate-900">{label}</h2>
        <div className="flex gap-3 text-xs text-slate-600" aria-live="polite">
          <span><strong>{tokenCount}</strong> est. tokens</span>
          <span><strong>{wordCount}</strong> words</span>
          <span><strong>{charCount}</strong> chars</span>
        </div>
      </div>

      <div>
        <label htmlFor={sysId} className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
          System Instructions
        </label>
        <textarea
          id={sysId}
          rows={3}
          value={systemPrompt}
          onChange={(e) => onSystemChange(e.target.value)}
          placeholder="Define role, constraints, and output format..."
          className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor={userId} className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
          User Prompt
        </label>
        <textarea
          id={userId}
          rows={5}
          value={userPrompt}
          onChange={(e) => onUserChange(e.target.value)}
          placeholder="Paste your task, input data, or few-shot examples..."
          className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>
    </section>
  );
}
