import json
import boto3
import os
import datetime

dynamodb = boto3.resource('dynamodb')

BOOKINGS_TABLE = os.environ.get("BOOKINGS_TABLE")
VEHICLES_TABLE = os.environ.get("VEHICLES_TABLE")

def lambda_handler(event, context):
    try:
        # Extract headers
        headers = event.get('headers', {})
        user_id = headers.get('user_id')
        user_type = headers.get('user_type')

        if not user_id or not user_type:
            return {
                "statusCode": 401,
                "body": json.dumps({"error": "Unauthorized - missing user_id or user_type in headers"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Parse request body
        body = json.loads(event.get("body", "{}"))
        booking_id = body.get("booking_id")

        if not booking_id:
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing booking_id in request body"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        bookings_table = dynamodb.Table(BOOKINGS_TABLE)
        vehicles_table = dynamodb.Table(VEHICLES_TABLE)

        # Step 1: Get the booking details
        booking_response = bookings_table.get_item(Key={"booking_id": booking_id})
        booking = booking_response.get("Item")

        if not booking:
            return {
                "statusCode": 404,
                "body": json.dumps({"error": "Booking not found"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Optional: Verify user_id matches booking owner
        if booking.get("user_id") != user_id:
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "Unauthorized - booking does not belong to you"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Step 2: Update booking with end time and status
        end_time = datetime.datetime.utcnow().isoformat()

        bookings_table.update_item(
            Key={"booking_id": booking_id},
            UpdateExpression="SET end_time = :end, #s = :status",
            ExpressionAttributeValues={
                ":end": end_time,
                ":status": "COMPLETED"
            },
            ExpressionAttributeNames={
                "#s": "status"
            }
        )

        # Step 3: Mark vehicle as available
        scooter_id = booking["scooter_id"]
        vehicles_table.update_item(
            Key={"vehicle_id": scooter_id},
            UpdateExpression="SET is_available = :true",
            ExpressionAttributeValues={":true": True}
        )

        return {
            "statusCode": 200,
            "body": json.dumps({"message": "Booking ended successfully", "booking_id": booking_id}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

    except Exception as e:
        print("Error in end_booking:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }
