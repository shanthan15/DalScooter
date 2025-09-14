import json
import uuid
import boto3
import os
import datetime

# AWS clients
DYNAMODB = boto3.resource('dynamodb')
VEHICLES_TABLE = os.environ.get("VEHICLES_TABLE")

def lambda_handler(event, context):
    try:
        # Extract user info from request headers
        headers = event.get("headers", {})
        user_id = headers.get("user_id")
        user_type = headers.get("user_type")

        # Only franchise owners can add vehicles
        if not user_id or user_type != "FRANCHISE":
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "Unauthorized: Only franchise owners can add vehicles."}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        body = json.loads(event.get("body", "{}"))

        # Validate required fields
        required_fields = ["vehicle_type", "access_code", "hourly_rate"]
        if not all(field in body and body[field] for field in required_fields):
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing required fields: vehicle_type, access_code, hourly_rate"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        vehicle_id = str(uuid.uuid4())
        created_at = datetime.datetime.utcnow().isoformat()

        item = {
            "vehicle_id": vehicle_id,
            "owner_id": user_id,
            "vehicle_type": body["vehicle_type"],
            "access_code": body["access_code"],
            "hourly_rate": body["hourly_rate"],
            "created_at": created_at,
            "is_available": True
        }

        # Optional fields
        if "features" in body:
            item["features"] = body["features"]
        if "discount_code" in body:
            item["discount_code"] = body["discount_code"]

        table = DYNAMODB.Table(VEHICLES_TABLE)
        table.put_item(Item=item)

        return {
            "statusCode": 201,
            "body": json.dumps({
                "message": "Vehicle added successfully",
                "vehicle_id": vehicle_id
            }),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

    except Exception as e:
        print("Error:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }
