import json
import boto3
import os

dynamodb = boto3.client('dynamodb')

BOOKINGS_TABLE = os.environ.get('BOOKINGS_TABLE')
USER_ID_INDEX = 'user_id-index'

def lambda_handler(event, context):
    try:
        # Extract user_id from headers
        headers = event.get("headers", {})
        user_id = headers.get("user_id")

        if not user_id:
            return {
                "statusCode": 401,
                "body": json.dumps({"error": "Unauthorized: Missing user_id in headers."}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Query bookings using the user_id GSI
        response = dynamodb.query(
            TableName=BOOKINGS_TABLE,
            IndexName=USER_ID_INDEX,
            KeyConditionExpression="user_id = :uid",
            ExpressionAttributeValues={
                ":uid": {"S": user_id}
            }
        )

        # Convert DynamoDB response to plain Python dicts
        bookings = []
        for item in response.get("Items", []):
            booking = {k: list(v.values())[0] for k, v in item.items()}
            bookings.append(booking)

        return {
            "statusCode": 200,
            "body": json.dumps({"bookings": bookings}),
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
