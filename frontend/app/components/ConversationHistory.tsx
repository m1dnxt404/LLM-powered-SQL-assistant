"use client";

import type { HistoryEntry } from "../lib/api";

interface ConversationHistoryProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
}

export function ConversationHistory({ history, onSelect }: ConversationHistoryProps) {
  if (history.length === 0) {
    return (
      <div
        className="px-4 py-6 text-center text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        No queries yet. Ask something to get started.
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-1 p-2">
      {history.map((entry, idx) => (
        <li key={idx}>
          <button
            onClick={() => onSelect(entry)}
            className="w-full text-left rounded-lg px-3 py-2 text-xs transition-colors hover:bg-white/5 focus:outline-none focus:ring-1"
            style={{
              color: "var(--text-primary)",
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ["--tw-ring-color" as any]: "var(--accent)",
            }}
          >
            <span
              className="block font-medium truncate"
              style={{ color: "var(--text-primary)" }}
            >
              {entry.question}
            </span>
            <span className="flex items-center gap-2 mt-0.5" style={{ color: "var(--text-muted)" }}>
              <span>{entry.result.row_count} row{entry.result.row_count !== 1 ? "s" : ""}</span>
              <span
                className="capitalize px-1.5 py-0.5 rounded text-xs"
                style={{ background: "var(--bg-surface)", color: "var(--text-muted)" }}
              >
                {entry.provider}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
