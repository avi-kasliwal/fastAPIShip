from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm

from api.dependencies import SellerServiceDep, get_seller_access_token
from api.schemas.seller import SellerCreate, SellerRead
from database.redis import add_jti_to_blacklist

router = APIRouter(prefix="/seller", tags=["Seller"])


# Register the seller
@router.post("/signup", response_model=SellerRead)
async def register_seller(
    seller: SellerCreate,
    service: SellerServiceDep,
):
    return await service.add(seller)


# Login the seller
@router.post("/login")
async def login_seller(
    request_form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: SellerServiceDep,
):
    token = await service.token(request_form.username, request_form.password)
    return {
        "access_token": token,
        "type": "JWT",
    }


@router.post("/logout")
async def logout_seller(
    token_data: Annotated[dict, Depends(get_seller_access_token)],
) -> dict:

    await add_jti_to_blacklist(token_data["jti"])

    return {
        "detail": "Logged Out!",
    }
