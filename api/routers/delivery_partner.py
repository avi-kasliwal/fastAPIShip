from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm

from api.dependencies import (
    DeliverPartnerServiceDep,
    DeliveryPartnerDep,
    get_partner_access_token,
)
from api.schemas.delivery_partner import (
    DeliveryPartnerCreate,
    DeliveryPartnerRead,
    DeliveryPartnerUpdate,
)
from database.redis import add_jti_to_blacklist

router = APIRouter(prefix="/partner", tags=["Delivery Partner"])


# Register the delivery_partner
@router.post("/signup", response_model=DeliveryPartnerRead)
async def register_delivery_partner(
    seller: DeliveryPartnerCreate, service: DeliverPartnerServiceDep
):
    return await service.add(seller)


# Login the delivery_partner
@router.post("/login")
async def login_delivery_partner(
    request_form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: DeliverPartnerServiceDep,
):
    token = await service.token(request_form.username, request_form.password)
    return {
        "access_token": token,
        "type": "JWT",
    }


# Update the delivery partner
@router.post("/", response_model=DeliveryPartnerUpdate)
async def update_delivery_partner(
    partner_update: DeliveryPartnerUpdate,
    partner: DeliveryPartnerDep,
    service: DeliverPartnerServiceDep,
):
    return await service.update(
        partner.sqlmodel_update(partner_update),
    )


# Logout the delivery_partner
@router.post("/logout")
async def logout_delivery_partner(
    token_data: Annotated[dict, Depends(get_partner_access_token)],
) -> dict:

    await add_jti_to_blacklist(token_data["jti"])

    return {
        "detail": "Logged Out!",
    }
