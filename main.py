from fastapi import FastAPI, HTTPException, status
from typing import Any
from schemas import ShipmentRead, ShipmentCreate, ShipmentUpdate
from scalar_fastapi import get_scalar_api_reference
from database import save, shipments

app = FastAPI()



# Query Parameters
@app.get("/shipment", response_model = ShipmentRead)
def get_shipment(id: int | None = None):

    if id is None:
        id = max(shipments.keys())
        return shipments[id]

    if id not in shipments:
        raise HTTPException (
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Given ID does not exist!"
        )

    return shipments[id]


# Request Body
@app.post("/shipment")
def submit_shipment(data: ShipmentCreate) -> dict[str, Any]:

    new_id = max(shipments.keys()) + 1
    shipment = {
        **data.model_dump(),
        "id": new_id,
        "status": "placed"
    }

    shipments[new_id] = shipment
    save()

    return {
        "msg": f"added shipment, id: {new_id}"
    }
## Set response_model = None for skipping validations

# PATCH Method
@app.patch("/shipment", response_model = ShipmentRead)
def update_shipment(id: int, body: ShipmentUpdate):
    if id not in shipments:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Given ID does not exist!"
        )

    updates = body.model_dump(exclude_unset=True, exclude_none=True)
    shipments[id].update(updates)
    save()
    return shipments[id]


# DELETE Method
@app.delete("/shipment")
def delete_shipment(id: int) -> dict[str, Any]:
    if id not in shipments:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Given ID does not exist!"
        )

    shipments.pop(id)
    save()

    return {
        "detail": f"Deleted shipment with id: {id}"
    }


@app.get('/scalar_docs', include_in_schema = False)
def get_scalar_docs():
    return get_scalar_api_reference(
        openapi_url = app.openapi_url,
        title = "Scalar API"
    )