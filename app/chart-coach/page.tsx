"use client";

import { useState } from "react";

type AnalysisResult = {
  bias: string;
  setup: string;
  action: string;
  invalidations: string[];
  notes?: string;
};

export default function ChartCoachPage() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setResult(null);
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAnalyze = async () => {
    if (!previewUrl) {
      setError("Upload a chart first.");
      return;
    }

    const fileInput = document.querySelector<HTMLInputElement>(
      'input[type="file"]'
    );
    const file = fileInput?.files?.[0];
    if (!file) {
      setError("No file selected.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/analyze-chart", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze chart");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex justify-center px-4 py-10">
      <div className="w-full max-w-5xl space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Prince&apos;s 0DTE Chart Coach
            </h1>
            <p className="text-slate-400 mt-1">
              Upload a screenshot of your SPY chart and get a trade plan based
              on your strategy: trend, MACD and break & retest.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs rounded-full border border-emerald-500/40 px-3 py-1 bg-emerald-500/10">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Live with OpenAI Vision
          </span>
        </header>

        <div className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6">
          {/* Left column: upload + preview */}
          <section className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:p-5 shadow-lg shadow-black/50">
              <h2 className="text-lg font-semibold mb-2">1. Upload your chart</h2>
              <p className="text-sm text-slate-400 mb-4">
                Use a full screenshot of your trading platform (15m/5m combo
                works best). The AI will read price action, MACD and structure.
              </p>

              <label className="flex flex-col items-center justify-center border border-dashed border-slate-700 rounded-xl p-6 cursor-pointer hover:border-emerald-500/70 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <span className="text-sm font-medium">
                  Click to upload chart screenshot
                </span>
                <span className="text-xs text-slate-400 mt-1">
                  PNG, JPG, or JPEG
                </span>
                {fileName && (
                  <span className="mt-3 text-xs text-emerald-300 truncate max-w-full">
                    Selected: {fileName}
                  </span>
                )}
              </label>

              <button
                onClick={handleAnalyze}
                disabled={loading || !previewUrl}
                className={`mt-4 w-full rounded-xl px-4 py-2 text-sm font-semibold transition-all
                  ${
                    loading || !previewUrl
                      ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                      : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/40"
                  }`}
              >
                {loading ? "Analyzing chart…" : "Analyze this chart"}
              </button>

              {error && (
                <p className="mt-3 text-xs text-red-400 bg-red-950/40 border border-red-800/60 rounded-md px-3 py-2">
                  {error}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:p-5 h-[360px] flex flex-col">
              <h2 className="text-lg font-semibold mb-3">Chart preview</h2>
              <div className="flex-1 flex items-center justify-center bg-slate-950/60 rounded-xl overflow-hidden">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Chart preview"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <p className="text-sm text-slate-500 text-center px-4">
                    No chart uploaded yet. Choose a screenshot to see it here.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Right column: analysis result */}
          <section className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:p-5 min-h-[260px] flex flex-col">
              <h2 className="text-lg font-semibold mb-2">2. Trade plan</h2>
              <p className="text-sm text-slate-400 mb-3">
                AI-generated analysis based on your strategy rules.
              </p>

              {!result && !loading && (
                <p className="text-sm text-slate-500 mt-4">
                  Upload a chart and click{" "}
                  <span className="text-slate-200 font-semibold">
                    &quot;Analyze this chart&quot;
                  </span>{" "}
                  to see your trade plan.
                </p>
              )}

              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                </div>
              )}

              {result && (
                <div className="space-y-3 mt-2 text-sm">
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">
                      Bias
                    </span>
                    <p className="font-medium text-emerald-300">
                      {result.bias}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">
                      Setup
                    </span>
                    <p className="font-medium text-slate-100">{result.setup}</p>
                  </div>

                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">
                      Action
                    </span>
                    <p className="mt-1 leading-relaxed text-slate-100">
                      {result.action}
                    </p>
                  </div>

                  {result.invalidations?.length > 0 && (
                    <div>
                      <span className="text-xs uppercase tracking-wide text-slate-400">
                        Invalidation rules
                      </span>
                      <ul className="mt-1 list-disc list-inside space-y-1 text-slate-200">
                        {result.invalidations.map((rule, idx) => (
                          <li key={idx}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.notes && (
                    <p className="mt-2 text-xs text-slate-400 border-t border-slate-800 pt-2">
                      {result.notes}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-400 space-y-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Strategy Overview
              </h3>
              <p>
                This coach analyzes SPY 0DTE trades based on Prince&apos;s strategy:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Trend identification using higher timeframes</li>
                <li>MACD confirmation for momentum</li>
                <li>Break & retest structure for entries</li>
                <li>Risk management via invalidation rules</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
