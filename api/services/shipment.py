from datetime import UTC, datetime, timedelta
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from api.schemas.shipment import ShipmentCreate
from api.services.base import BaseService
from api.services.delivery_partner import DeliveryPartnerService
from database.models import Seller, Shipment, ShipmentStatus


class ShipmentService(BaseService):
    def __init__(
        self,
        session: AsyncSession,
        partner_service: DeliveryPartnerService,
    ):
        super().__init__(Shipment, session)
        self.partner_service = partner_service

    async def get(self, id: UUID) -> Shipment | None:
        return await self._get(id)

    async def add(self, shipment_create: ShipmentCreate, seller: Seller) -> Shipment:
        new_shipment = Shipment(
            **shipment_create.model_dump(),
            status=ShipmentStatus.placed,
            estimated_delivery=datetime.now(UTC) + timedelta(days=3),
            seller_id=seller.id,
        )
        await self.partner_service.assign_shipment(new_shipment)

        return await self._create(new_shipment)

    async def update(self, id: UUID, shipment_update: dict) -> Shipment:
        shipment = await self.session.get(Shipment, id)
        if shipment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Given ID does not exist!"
            )

        shipment.sqlmodel_update(shipment_update)

        return await self._update(shipment)

    async def delete(self, id: UUID) -> None:
        shipment = await self.get(id)
        if shipment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Given ID does not exist!"
            )

        await self._delete(shipment)
