from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.llm_service import LLMService, Provider
from app.services.schema_service import SchemaService
from app.services.sql_validator import SQLValidator

router = APIRouter()

llm_service = LLMService()
sql_validator = SQLValidator()


class QueryRequest(BaseModel):
    question: str
    session_id: str = "default"
    provider: Provider = "claude"


class QueryResponse(BaseModel):
    sql: str
    columns: list[str]
    rows: list[list[Any]]
    row_count: int
    provider: Provider


@router.post("/query", response_model=QueryResponse)
async def run_query(body: QueryRequest, db: AsyncSession = Depends(get_db)):
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    schema_service = SchemaService(db)
    schema_summary = await schema_service.get_schema_summary()

    sql = await llm_service.generate_sql(
        question=body.question,
        schema_summary=schema_summary,
        session_id=body.session_id,
        provider=body.provider,
    )

    validated_sql = sql_validator.validate_and_sanitize(sql)

    columns, rows = await schema_service.execute_query(validated_sql)

    return QueryResponse(
        sql=validated_sql,
        columns=columns,
        rows=rows,
        row_count=len(rows),
        provider=body.provider,
    )


@router.delete("/query/history/{session_id}")
async def clear_history(session_id: str):
    llm_service.clear_session(session_id)
    return {"message": f"History cleared for session '{session_id}'."}
