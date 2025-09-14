import json
import boto3
import os

dynamodb = boto3.resource('dynamodb')
VEHICLES_TABLE = os.environ.get("VEHICLES_TABLE")

def lambda_handler(event, context):
    try:
        # Extract user info from header
        headers = event.get("headers", {})
        user_id = headers.get("user_id")
        user_type = headers.get("user_type")

        if not user_id or user_type != "FRANCHISE":
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "Access denied: Only franchise owners can delete vehicles"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Extract vehicle_id from path parameters
        vehicle_id = event.get("pathParameters", {}).get("vehicle_id")
        if not vehicle_id:
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing vehicle_id in path"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        table = dynamodb.Table(VEHICLES_TABLE)

        # Fetch the vehicle to verify ownership
        response = table.get_item(Key={"vehicle_id": vehicle_id})
        vehicle = response.get("Item")

        if not vehicle:
            return {
                "statusCode": 404,
                "body": json.dumps({"error": "Vehicle not found"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        if vehicle.get("owner_id") != user_id:
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "You can only delete your own vehicles"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Delete the vehicle
        table.delete_item(Key={"vehicle_id": vehicle_id})

        return {
            "statusCode": 200,
            "body": json.dumps({"message": "Vehicle deleted successfully"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

    except Exception as e:
        print("Error in delete_vehicle:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }
