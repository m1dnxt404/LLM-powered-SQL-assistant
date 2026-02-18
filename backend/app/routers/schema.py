from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.schema_service import SchemaService

router = APIRouter()


@router.get("/schema")
async def get_schema(db: AsyncSession = Depends(get_db)):
    schema_service = SchemaService(db)
    tables = await schema_service.get_tables_with_columns()
    return {"tables": tables}
