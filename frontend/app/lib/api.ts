const API_BASE = "/api";

export type Provider = "claude" | "openai" | "deepseek" | "ollama";

export interface QueryRequest {
  question: string;
  session_id: string;
  provider: Provider;
}

export interface QueryResponse {
  sql: string;
  columns: string[];
  rows: unknown[][];
  row_count: number;
  provider: Provider;
}

export interface HistoryEntry {
  question: string;
  result: QueryResponse;
  provider: Provider;
}

export interface TableColumn {
  name: string;
  type: string;
  nullable: boolean;
}

export interface TableSchema {
  name: string;
  columns: TableColumn[];
}

export interface SchemaResponse {
  tables: TableSchema[];
}

export async function postQuery(body: QueryRequest): Promise<QueryResponse> {
  const res = await fetch(`${API_BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.detail ?? `Request failed with status ${res.status}.`);
  }

  return res.json() as Promise<QueryResponse>;
}

export async function fetchSchema(): Promise<SchemaResponse> {
  const res = await fetch(`${API_BASE}/schema`);

  if (!res.ok) {
    throw new Error(`Failed to fetch schema: ${res.status}.`);
  }

  return res.json() as Promise<SchemaResponse>;
}
