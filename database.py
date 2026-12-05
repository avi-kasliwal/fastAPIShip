import json

shipments = {}

with open("shipments.json") as json_file:
    data = json.load(json_file)

    for val in data:
        shipments[val["id"]] = val



def save():
    with open("shipments.json", "w") as json_file:
        json.dump(
            list(shipments.values()),
            json_file
        )