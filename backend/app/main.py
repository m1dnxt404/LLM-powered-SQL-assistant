from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import query, schema

app = FastAPI(
    title="LLM-Powered SQL Assistant",
    description="Natural language to SQL query assistant backed by Anthropic Claude.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(query.router, prefix="/api")
app.include_router(schema.router, prefix="/api")


@app.get("/health")
async def health_check():
    return {"status": "ok"}
