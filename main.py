from contextlib import asynccontextmanager

from fastapi import FastAPI
from rich import panel, print
from scalar_fastapi import get_scalar_api_reference

from api.router import master_router
from database.session import create_db_tables


@asynccontextmanager
async def lifespan_handler(app: FastAPI):
    print(panel.Panel("Server is starting...", border_style="green"))
    await create_db_tables()
    yield
    print(panel.Panel("...Server is stopped", border_style="red"))


app = FastAPI(lifespan=lifespan_handler)
app.include_router(master_router)


@app.get("/scalar_docs", include_in_schema=False)
def get_scalar_docs():
    return get_scalar_api_reference(openapi_url=app.openapi_url, title="Scalar API")
