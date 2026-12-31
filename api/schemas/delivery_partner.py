from pydantic import BaseModel, ConfigDict, EmailStr


class BaseDeliveryPartner(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    email: EmailStr
    serviceable_zip_codes: list[int]
    max_handling_capacity: int


class DeliveryPartnerRead(BaseDeliveryPartner):
    pass


class DeliveryPartnerCreate(BaseDeliveryPartner):
    password: str


class DeliveryPartnerUpdate(BaseModel):
    serviceable_zip_codes: list[int]
    max_handling_capacity: int
