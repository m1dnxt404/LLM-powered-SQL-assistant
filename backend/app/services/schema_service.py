import asyncio
from typing import Any

from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings

_SCHEMA_CACHE: str | None = None


class SchemaService:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def get_schema_summary(self) -> str:
        global _SCHEMA_CACHE
        if _SCHEMA_CACHE is not None:
            return _SCHEMA_CACHE

        tables = await self.get_tables_with_columns()
        lines: list[str] = []

        for table in tables:
            col_defs = ", ".join(
                f"{c['name']} {c['type']}" for c in table["columns"]
            )
            lines.append(f"Table: {table['name']}({col_defs})")

        _SCHEMA_CACHE = "\n".join(lines)
        return _SCHEMA_CACHE

    async def get_tables_with_columns(self) -> list[dict[str, Any]]:
        query = text("""
            SELECT
                c.table_name,
                c.column_name,
                c.data_type,
                c.is_nullable
            FROM information_schema.columns c
            WHERE c.table_schema = 'public'
            ORDER BY c.table_name, c.ordinal_position
        """)

        result = await self._db.execute(query)
        rows = result.fetchall()

        tables: dict[str, list[dict]] = {}
        for table_name, column_name, data_type, is_nullable in rows:
            if table_name not in tables:
                tables[table_name] = []
            tables[table_name].append(
                {"name": column_name, "type": data_type, "nullable": is_nullable == "YES"}
            )

        return [{"name": name, "columns": cols} for name, cols in tables.items()]

    async def execute_query(self, sql: str) -> tuple[list[str], list[list[Any]]]:
        try:
            async with asyncio.timeout(settings.QUERY_TIMEOUT_SECONDS):
                result = await self._db.execute(text(sql))
                columns = list(result.keys())
                rows = [list(row) for row in result.fetchall()]
                return columns, rows
        except asyncio.TimeoutError:
            raise HTTPException(
                status_code=408,
                detail=f"Query timed out after {settings.QUERY_TIMEOUT_SECONDS} seconds.",
            )
        except Exception as exc:
            raise HTTPException(
                status_code=422,
                detail=f"Query execution failed: {exc}",
            )
