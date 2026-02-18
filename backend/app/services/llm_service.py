from enum import Enum
from typing import Literal

from anthropic import AsyncAnthropic
from openai import AsyncOpenAI

from app.config import settings

_SYSTEM_PROMPT = """You are an expert SQL assistant. Your only job is to convert the user's natural language question into a single, valid PostgreSQL SELECT query.

Rules you must follow:
1. Output ONLY the raw SQL query — no explanations, no markdown fences, no comments.
2. Only use SELECT statements. Never use DROP, DELETE, UPDATE, INSERT, TRUNCATE, ALTER, CREATE, GRANT, or any other mutating statement.
3. Always alias aggregated columns with descriptive names (e.g., COUNT(*) AS total_orders).
4. Use table aliases when joining multiple tables.
5. Do not add a LIMIT clause — the system will apply one automatically.
6. If the question is ambiguous, make a reasonable assumption and generate the most useful query.

Database schema:
{schema}
"""

Provider = Literal["claude", "openai", "ollama", "deepseek"]


class LLMService:
    def __init__(self) -> None:
        self._sessions: dict[str, list[dict]] = {}

        self._claude = AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)

        self._openai = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

        self._deepseek = AsyncOpenAI(
            api_key=settings.DEEPSEEK_API_KEY,
            base_url="https://api.deepseek.com",
        )

        # Ollama exposes an OpenAI-compatible endpoint at /v1
        self._ollama = AsyncOpenAI(
            api_key="ollama",
            base_url=f"{settings.OLLAMA_BASE_URL}/v1",
        )

    async def generate_sql(
        self,
        question: str,
        schema_summary: str,
        session_id: str,
        provider: Provider = "claude",
    ) -> str:
        history = self._sessions.setdefault(session_id, [])
        history.append({"role": "user", "content": question})

        system = _SYSTEM_PROMPT.format(schema=schema_summary)

        if provider == "claude":
            sql = await self._call_claude(system, history)
        else:
            sql = await self._call_openai_compatible(provider, system, history)

        history.append({"role": "assistant", "content": sql})

        # Keep the last 20 turns (10 exchanges) to bound memory usage
        if len(history) > 20:
            self._sessions[session_id] = history[-20:]

        return sql

    def clear_session(self, session_id: str) -> None:
        self._sessions.pop(session_id, None)

    # ─── Private helpers ───────────────────────────────────────────────

    async def _call_claude(self, system: str, history: list[dict]) -> str:
        response = await self._claude.messages.create(
            model=settings.CLAUDE_MODEL,
            max_tokens=1024,
            system=system,
            messages=history,
        )
        return response.content[0].text.strip()

    async def _call_openai_compatible(
        self,
        provider: Provider,
        system: str,
        history: list[dict],
    ) -> str:
        client, model = self._resolve_openai_provider(provider)

        messages = [{"role": "system", "content": system}, *history]

        response = await client.chat.completions.create(
            model=model,
            max_tokens=1024,
            messages=messages,  # type: ignore[arg-type]
        )
        return (response.choices[0].message.content or "").strip()

    def _resolve_openai_provider(
        self, provider: Provider
    ) -> tuple[AsyncOpenAI, str]:
        match provider:
            case "openai":
                return self._openai, settings.OPENAI_MODEL
            case "deepseek":
                return self._deepseek, settings.DEEPSEEK_MODEL
            case "ollama":
                return self._ollama, settings.OLLAMA_MODEL
            case _:
                raise ValueError(f"Unknown provider: {provider}")
