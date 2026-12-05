from enum import Enum
from pydantic import BaseModel, Field

class ShipmentStatus(str, Enum):
    placed = "placed"
    in_transit = "in_transit"
    out_for_delivery = "out_for_delivery"
    delivered = "delivered"


class BaseShipment(BaseModel):
    content: str = Field(max_length = 25)
    weight: float = Field(le = 25, ge = 0.5, description = "Weight in Kilos")
    destination: int | None = Field(default = None)


class ShipmentRead(BaseShipment):
    status: ShipmentStatus


class ShipmentCreate(BaseShipment):
    pass


class ShipmentUpdate(BaseModel):
    content: str | None = Field(default=None, max_length=25)
    weight: float | None = Field(default=None, ge=0.5, le=25)
    destination: int | None = None
    status: ShipmentStatus | None = None