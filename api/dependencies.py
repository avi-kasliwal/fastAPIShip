from typing import Annotated
from uuid import UUID

from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from api.core.security import oauth2_scheme
from api.services.seller import SellerService
from api.services.shipment import ShipmentService
from database.models import Seller
from database.redis import is_jti_blacklisted
from database.session import get_session
from utils import decode_access_token

SessionDep = Annotated[AsyncSession, Depends(get_session)]


def get_shipment_service(session: SessionDep):
    return ShipmentService(session)


ServiceDep = Annotated[ShipmentService, Depends(get_shipment_service)]


def get_seller_service(session: SessionDep):
    return SellerService(session)


SellerServiceDep = Annotated[SellerService, Depends(get_seller_service)]


async def get_access_token(
    token: Annotated[str, Depends(oauth2_scheme)],
) -> dict:
    data = decode_access_token(token)

    if data is None or await is_jti_blacklisted(data["jti"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid access token",
        )

    return data


async def get_current_seller(
    token_data: Annotated[dict, Depends(get_access_token)], session: SessionDep
):
    return await session.get(
        Seller,
        UUID(token_data["user"]["id"]),
    )


SellerDep = Annotated[Seller, Depends(get_current_seller)]
