import re

import sqlparse
from fastapi import HTTPException

BLOCKED_KEYWORDS = {
    "DROP", "DELETE", "UPDATE", "INSERT", "TRUNCATE",
    "ALTER", "CREATE", "GRANT", "REVOKE", "REPLACE",
    "MERGE", "CALL", "EXEC", "EXECUTE",
}


class SQLValidator:
    def validate_and_sanitize(self, sql: str) -> str:
        sql = self._strip_markdown_fences(sql)
        sql = sql.strip().rstrip(";")

        self._assert_single_statement(sql)
        self._assert_select_only(sql)
        self._assert_no_blocked_keywords(sql)

        sql = self._enforce_limit(sql)

        return sql

    # ─── Private helpers ───────────────────────────────────────────────

    def _strip_markdown_fences(self, sql: str) -> str:
        sql = re.sub(r"^```(?:sql)?\s*", "", sql.strip(), flags=re.IGNORECASE)
        sql = re.sub(r"\s*```$", "", sql.strip())
        return sql.strip()

    def _assert_single_statement(self, sql: str) -> None:
        statements = [s for s in sqlparse.split(sql) if s.strip()]
        if len(statements) != 1:
            raise HTTPException(
                status_code=400,
                detail="Only a single SQL statement is allowed per request.",
            )

    def _assert_select_only(self, sql: str) -> None:
        parsed = sqlparse.parse(sql)
        if not parsed:
            raise HTTPException(status_code=400, detail="Could not parse SQL statement.")

        statement_type = parsed[0].get_type()
        if statement_type != "SELECT":
            raise HTTPException(
                status_code=400,
                detail=f"Only SELECT statements are allowed. Received: {statement_type}.",
            )

    def _assert_no_blocked_keywords(self, sql: str) -> None:
        tokens = re.findall(r"\b\w+\b", sql.upper())
        found = BLOCKED_KEYWORDS.intersection(tokens)
        if found:
            raise HTTPException(
                status_code=400,
                detail=f"Query contains blocked keyword(s): {', '.join(found)}.",
            )

    def _enforce_limit(self, sql: str, max_rows: int = 200) -> str:
        upper = sql.upper()
        if "LIMIT" not in upper:
            sql = f"{sql} LIMIT {max_rows}"
        return sql
