from passlib.context import CryptContext
from sqlalchemy.ext.asyncio import AsyncSession

from api.schemas.seller import SellerCreate
from database.models import Seller

password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class SellerService:
    def __init__(self, session: AsyncSession) -> Seller:
        self.session = session

    async def add(self, credentials: SellerCreate):
        seller = Seller(
            **credentials.model_dump(exclude=["password"]),
            password_hash=password_context.hash(credentials.password),
        )

        self.session.add(seller)
        await self.session.commit()
        await self.session.refresh(seller)

        return seller
