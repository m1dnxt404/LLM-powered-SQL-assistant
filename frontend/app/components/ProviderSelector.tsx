"use client";

import type { Provider } from "../lib/api";

interface ProviderOption {
  id: Provider;
  label: string;
  description: string;
  color: string;
}

const PROVIDERS: ProviderOption[] = [
  {
    id: "claude",
    label: "Claude",
    description: "Anthropic",
    color: "#d97706",
  },
  {
    id: "openai",
    label: "OpenAI",
    description: "GPT-4o",
    color: "#10a37f",
  },
  {
    id: "deepseek",
    label: "Deepseek",
    description: "deepseek-chat",
    color: "#3b82f6",
  },
  {
    id: "ollama",
    label: "Ollama",
    description: "Local",
    color: "#8b5cf6",
  },
];

interface ProviderSelectorProps {
  value: Provider;
  onChange: (provider: Provider) => void;
  disabled?: boolean;
}

export function ProviderSelector({
  value,
  onChange,
  disabled = false,
}: ProviderSelectorProps) {
  return (
    <div className="flex items-center gap-1 rounded-lg p-1" style={{ background: "var(--bg-primary)" }}>
      {PROVIDERS.map((p) => {
        const isActive = value === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onChange(p.id)}
            disabled={disabled}
            title={p.description}
            className="relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50 focus:outline-none"
            style={
              isActive
                ? {
                    background: "var(--bg-surface)",
                    color: p.color,
                    boxShadow: `0 0 0 1px ${p.color}40`,
                  }
                : {
                    color: "var(--text-muted)",
                  }
            }
            aria-pressed={isActive}
          >
            {/* Colour dot */}
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ background: isActive ? p.color : "var(--border)" }}
            />
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
