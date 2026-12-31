from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from api.dependencies import DeliveryPartnerDep, SellerDep, ServiceDep
from api.schemas.shipment import ShipmentCreate, ShipmentRead, ShipmentUpdate
from database.models import Shipment

router = APIRouter(prefix="/shipment", tags=["Shipment"])


# Query Parameters
@router.get("/", response_model=ShipmentRead)
async def get_shipment(
    id: UUID,
    service: ServiceDep,
):

    shipment = await service.get(id)

    if shipment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Given ID does not exist!"
        )

    return shipment


# Request Body
@router.post("/")
async def submit_shipment(
    data: ShipmentCreate,
    service: ServiceDep,
    seller: SellerDep,
) -> Shipment:
    return await service.add(data, seller)


## Set response_model = None for skipping validations


# PATCH Method
@router.patch("/", response_model=ShipmentRead)
async def update_shipment(
    id: UUID,
    body: ShipmentUpdate,
    _: DeliveryPartnerDep,
    service: ServiceDep,
):
    update = body.model_dump(exclude_none=True)
    if not update:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="No data found to update"
        )

    return await service.update(id, update)


# DELETE Method
@router.delete("/")
async def delete_shipment(
    id: UUID,
    service: ServiceDep,
) -> dict[str, str]:
    await service.delete(id)

    return {"detail": f"Deleted shipment with id: {id}"}
