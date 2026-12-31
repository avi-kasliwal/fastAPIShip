from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from api.schemas.seller import SellerRead
from database.models import ShipmentStatus


class BaseShipment(BaseModel):
    content: str = Field(max_length=25)
    weight: float = Field(le=25, ge=0.5, description="Weight in Kilos")
    destination: int


class ShipmentRead(BaseShipment):
    id: UUID
    status: ShipmentStatus
    seller: SellerRead
    estimated_delivery: datetime | None = None


class ShipmentCreate(BaseShipment):
    pass


class ShipmentUpdate(BaseModel):
    status: ShipmentStatus | None = None
    estimated_delivery: datetime | None = None
