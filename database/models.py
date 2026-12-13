from datetime import datetime
from enum import Enum

from pydantic import EmailStr
from sqlalchemy import Column, DateTime
from sqlmodel import Field, SQLModel


class ShipmentStatus(str, Enum):
    placed = "placed"
    in_transit = "in_transit"
    out_for_delivery = "out_for_delivery"
    delivered = "delivered"


class Shipment(SQLModel, table=True):
    __tablename__ = "shipment"

    id: int = Field(default=None, primary_key=True)
    content: str
    weight: float = Field(le=25)
    destination: int
    status: ShipmentStatus
    # timezone=True → Postgres column "TIMESTAMP WITH TIME ZONE" banega,
    # jo datetime.now(UTC) jaisi timezone wali value store kar sakta hai
    estimated_delivery: datetime = Field(
        sa_column=Column(DateTime(timezone=True), nullable=False)
    )


class Seller(SQLModel, table=True):
    __tablename__ = "seller"

    id: int = Field(default=None, primary_key=True)
    name: str

    # credentials:
    email: EmailStr
    password_hash: str
