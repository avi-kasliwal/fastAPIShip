from fastapi import FastAPI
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

@app.get("/shipment")
def get_shipment():
    return {
        "content": "wooden table",
        "status": "in transit"
    }

@app.get("/shipment/latest")
def get_latest_shipment() -> dict[str, Any]:
    id = max(shipments.keys())
    return shipments[id]

# Path Parameters
@app.get("/shipment/{id}")
def get_shipment(id: int) -> dict[str, Any]:

    if id not in shipments:
        return {
            "Error": "Given ID does not exist!"
        }

    return shipments[id]

@app.get('/scalar_docs', include_in_schema = False)
def get_scalar_docs():
    return get_scalar_api_reference(
        openapi_url = app.openapi_url,
        title = "Scalar API"
    )