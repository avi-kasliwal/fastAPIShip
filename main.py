from fastapi import FastAPI, HTTPException, status
from typing import Any
from scalar_fastapi import get_scalar_api_reference

app = FastAPI()

shipments = {
    12701: {
        "weight": 0.6,
        "content": "glassware",
        "status": "placed"
    },
    12702: {
        "weight": 1.2,
        "content": "wooden table",
        "status": "in transit"
    },
    12703: {
        "weight": 2.5,
        "content": "ceramic tiles",
        "status": "packed"
    },
    12704: {
        "weight": 0.8,
        "content": "textbooks",
        "status": "placed"
    },
    12705: {
        "weight": 3.1,
        "content": "office chair",
        "status": "in transit"
    },
    12706: {
        "weight": 1.7,
        "content": "computer parts",
        "status": "packed"
    },
    12707: {
        "weight": 0.4,
        "content": "documents",
        "status": "dispatched"
    }
}

@app.get("/shipment/latest")
def get_latest_shipment() -> dict[str, Any]:
    id = max(shipments.keys())
    return shipments[id]

# Query Parameters
@app.get("/shipment")
def get_shipment(id: int | None = None) -> dict[str, Any]:

    if not id:
        id = max(shipments.keys())
        return shipments[id]

    if id not in shipments:
        raise HTTPException (
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Given ID does not exist!"
        )

    return shipments[id]

# POST Method
# @app.post("/shipment")
# def submit_shipment(content: str, weight: float) -> dict[str, str]:

#     if weight > 25:
#         raise HTTPException (
#             status_code = status.HTTP_406_NOT_ACCEPTABLE,
#             detail = "Max weight allowed is 25.0 Kilos"
#         )

#     new_id = max(shipments.keys()) + 1
#     shipment = {
#         "weight": weight,
#         "content": content,
#         "status": "placed"
#     }

#     shipments[new_id] = shipment

#     return {
#         "msg": f"added shipment, id: {new_id}"
#     }


# Request Body
@app.post("/shipment")
def submit_shipment_reqbody(data: dict[str, Any]) -> dict[str, Any]:

    content = data["content"]
    weight = data["weight"]

    if weight > 25:
        raise HTTPException (
            status_code = status.HTTP_406_NOT_ACCEPTABLE,
            detail = "Max weight allowed is 25.0 Kilos"
        )

    new_id = max(shipments.keys()) + 1
    shipment = {
        "weight": weight,
        "content": content,
        "status": "placed"
    }

    shipments[new_id] = shipment

    return {
        "msg": f"added shipment, id: {new_id}"
    }



@app.get('/scalar_docs', include_in_schema = False)
def get_scalar_docs():
    return get_scalar_api_reference(
        openapi_url = app.openapi_url,
        title = "Scalar API"
    )