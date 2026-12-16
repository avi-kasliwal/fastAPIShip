from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlmodel import SQLModel

from database.config import db_settings as settings

engine = create_async_engine(
    url=settings.POSTGRES_URL,
    echo=True,
)

# Session banane ka template: app start pe ek hi baar banta hai
async_session = async_sessionmaker(
    bind=engine,
    expire_on_commit=False,
)


async def create_db_tables():
    async with engine.begin() as connection:
        from database.models import Seller, Shipment  # noqa: F401

        await connection.run_sync(SQLModel.metadata.create_all)


async def get_session():
    async with async_session() as session:
        yield session
