"use client";

import { useState, useCallback } from "react";
import { QueryInput } from "./components/QueryInput";
import { ResultTable } from "./components/ResultTable";
import { ConversationHistory } from "./components/ConversationHistory";
import { ProviderSelector } from "./components/ProviderSelector";
import { postQuery } from "./lib/api";
import type { Provider, QueryResponse, HistoryEntry } from "./lib/api";

export default function Home() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [provider, setProvider] = useState<Provider>("claude");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeResult, setActiveResult] = useState<QueryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (question: string) => {
      setLoading(true);
      setError(null);

      try {
        const result = await postQuery({ question, session_id: sessionId, provider });
        setActiveResult(result);
        setHistory((prev) => [...prev, { question, result, provider }]);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "An unexpected error occurred.";
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [sessionId, provider]
  );

  const handleSelectHistory = useCallback((entry: HistoryEntry) => {
    setActiveResult(entry.result);
    setError(null);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg-primary)" }}>
      {/* Sidebar: conversation history */}
      <aside
        className="hidden md:flex flex-col w-72 shrink-0 border-r overflow-hidden"
        style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
      >
        <div
          className="px-4 py-3 border-b text-sm font-semibold tracking-wide"
          style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
        >
          Query History
        </div>
        <div className="flex-1 overflow-y-auto">
          <ConversationHistory history={history} onSelect={handleSelectHistory} />
        </div>
      </aside>

      {/* Main content */}
      <main className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-3 border-b shrink-0"
          style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ background: "var(--accent)" }}
            >
              SQL
            </div>
            <div>
              <h1 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                LLM SQL Assistant
              </h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Ask anything about your data in plain English
              </p>
            </div>
          </div>

          {/* Provider selector */}
          <ProviderSelector
            value={provider}
            onChange={setProvider}
            disabled={loading}
          />
        </header>

        {/* Result area */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!activeResult && !loading && !error && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <p className="text-lg font-medium" style={{ color: "var(--text-muted)" }}>
                Ask a question to get started
              </p>
              <p className="text-sm max-w-md" style={{ color: "var(--text-muted)" }}>
                Try &quot;Show me the top 5 employees by salary&quot; or &quot;How many orders were placed per month in 2024?&quot;
              </p>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center h-full">
              <div
                className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
              />
            </div>
          )}

          {error && (
            <div
              className="rounded-lg px-4 py-3 text-sm border"
              style={{
                background: "#2d1b1b",
                borderColor: "#7f3f3f",
                color: "#f87171",
              }}
            >
              {error}
            </div>
          )}

          {activeResult && !loading && (
            <ResultTable result={activeResult} />
          )}
        </div>

        {/* Query input */}
        <div
          className="shrink-0 px-6 py-4 border-t"
          style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
        >
          <QueryInput onSubmit={handleSubmit} disabled={loading} />
        </div>
      </main>
    </div>
  );
}
