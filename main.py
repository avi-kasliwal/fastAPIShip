from fastapi import FastAPI, HTTPException, status
from typing import Any
from schemas import ShipmentRead, ShipmentCreate, ShipmentUpdate
from scalar_fastapi import get_scalar_api_reference
from database import Database

app = FastAPI()
db = Database()



# Query Parameters
@app.get("/shipment", response_model = ShipmentRead)
def get_shipment(id: int | None = None):

    shipment = db.get(id)

    if shipment is None:
        raise HTTPException (
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Given ID does not exist!"
        )

    return shipment


# Request Body
@app.post("/shipment")
def submit_shipment(data: ShipmentCreate) -> dict[str, Any]:

    new_id = db.create(data)

    return {
        "msg": f"added shipment, id: {new_id}"
    }
## Set response_model = None for skipping validations

# PATCH Method
@app.patch("/shipment", response_model = ShipmentRead)
def update_shipment(id: int, body: ShipmentUpdate):
    shipment = db.update(id, body)
    return shipment


# DELETE Method
@app.delete("/shipment")
def delete_shipment(id: int) -> dict[str, Any]:
    db.delete(id)

    return {
        "detail": f"Deleted shipment with id: {id}"
    }


@app.get('/scalar_docs', include_in_schema = False)
def get_scalar_docs():
    return get_scalar_api_reference(
        openapi_url = app.openapi_url,
        title = "Scalar API"
    )