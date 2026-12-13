from pydantic import BaseModel, ConfigDict, EmailStr


class BaseSeller(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    email: EmailStr


class SellerRead(BaseSeller):
    pass


class SellerCreate(BaseSeller):
    password: str
