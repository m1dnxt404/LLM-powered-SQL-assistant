"use client";

import type { QueryResponse } from "../lib/api";

interface ResultTableProps {
  result: QueryResponse;
}

const PROVIDER_LABELS: Record<string, { label: string; color: string }> = {
  claude:   { label: "Claude",   color: "#d97706" },
  openai:   { label: "OpenAI",   color: "#10a37f" },
  deepseek: { label: "Deepseek", color: "#3b82f6" },
  ollama:   { label: "Ollama",   color: "#8b5cf6" },
};

export function ResultTable({ result }: ResultTableProps) {
  const { sql, columns, rows, row_count, provider } = result;
  const providerMeta = PROVIDER_LABELS[provider] ?? { label: provider, color: "var(--text-muted)" };

  return (
    <div className="flex flex-col gap-4">
      {/* Generated SQL */}
      <div
        className="rounded-xl p-4 border overflow-x-auto"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border)" }}
      >
        <div className="flex items-center justify-between mb-2">
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Generated SQL
          </p>
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              background: `${providerMeta.color}20`,
              color: providerMeta.color,
              border: `1px solid ${providerMeta.color}40`,
            }}
          >
            {providerMeta.label}
          </span>
        </div>
        <pre
          className="text-sm font-mono whitespace-pre-wrap break-words"
          style={{ color: "#a5d6a7" }}
        >
          {sql}
        </pre>
      </div>

      {/* Results */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="flex items-center justify-between px-4 py-2 border-b"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--border)",
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Results
          </p>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {row_count} row{row_count !== 1 ? "s" : ""}
          </span>
        </div>

        {rows.length === 0 ? (
          <div
            className="px-4 py-6 text-center text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            No results returned.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr style={{ background: "var(--bg-surface)" }}>
                  {columns.map((col) => (
                    <th
                      key={col}
                      className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider border-b whitespace-nowrap"
                      style={{
                        color: "var(--text-muted)",
                        borderColor: "var(--border)",
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="border-b transition-colors hover:bg-white/5"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className="px-4 py-2 font-mono text-xs whitespace-nowrap"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {cell === null || cell === undefined ? (
                          <span style={{ color: "var(--text-muted)" }}>NULL</span>
                        ) : (
                          String(cell)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
