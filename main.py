from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import FastAPI, HTTPException, status
from rich import panel, print
from scalar_fastapi import get_scalar_api_reference

from database.models import Shipment, ShipmentStatus
from database.session import SessionDep, create_db_tables
from schemas import ShipmentCreate, ShipmentRead, ShipmentUpdate


@asynccontextmanager
async def lifespan_handler(app: FastAPI):
    print(panel.Panel("Server is starting...", border_style="green"))
    create_db_tables()
    yield
    print(panel.Panel("...Server is stopped", border_style="red"))


app = FastAPI(lifespan=lifespan_handler)


# Query Parameters
@app.get("/shipment", response_model=ShipmentRead)
def get_shipment(id: int, session: SessionDep):

    shipment = session.get(Shipment, id)

    if shipment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Given ID does not exist!"
        )

    return shipment


# Request Body
@app.post("/shipment")
def submit_shipment(data: ShipmentCreate, session: SessionDep) -> dict[str, Any]:

    new_shipment = Shipment(
        **data.model_dump(),
        status=ShipmentStatus.placed,
        estimated_delivery=datetime.now(UTC) + timedelta(days=3),
    )

    session.add(new_shipment)
    session.commit()
    session.refresh(new_shipment)

    return {"msg": f"added shipment, id: {new_shipment.id}"}


## Set response_model = None for skipping validations


# PATCH Method
@app.patch("/shipment", response_model=ShipmentRead)
def update_shipment(id: int, body: ShipmentUpdate, session: SessionDep):
    update = body.model_dump(exclude_none=True)
    if not update:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="No data found to update"
        )

    shipment = session.get(Shipment, id)
    shipment.sqlmodel_update(update)

    session.add(shipment)
    session.commit()
    session.refresh(shipment)

    return shipment


# DELETE Method
@app.delete("/shipment")
def delete_shipment(id: int, session: SessionDep) -> dict[str, Any]:
    session.delete(Shipment, id)
    session.commit()

    return {"detail": f"Deleted shipment with id: {id}"}


@app.get("/scalar_docs", include_in_schema=False)
def get_scalar_docs():
    return get_scalar_api_reference(openapi_url=app.openapi_url, title="Scalar API")
