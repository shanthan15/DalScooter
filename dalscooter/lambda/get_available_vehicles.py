import json
import boto3
import os
from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource('dynamodb')
VEHICLES_TABLE = os.environ.get("VEHICLES_TABLE")

def lambda_handler(event, context):
    # Fixed CORS headers
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, user_id, user_type",
        "Access-Control-Allow-Credentials": "false",
        "Content-Type": "application/json"
    }
    
    try:
        # Handle OPTIONS request (CORS preflight)
        if event.get('httpMethod') == 'OPTIONS':
            return {
                "statusCode": 200,
                "headers": cors_headers,
                "body": json.dumps({"message": "CORS preflight"})
            }
        
        # Extract headers
        headers = event.get('headers', {})
        user_id = headers.get('user_id')
        user_type = headers.get('user_type')

        if not user_id or not user_type:
            return {
                "statusCode": 401,
                "body": json.dumps({"error": "Unauthorized - missing user_id or user_type in headers"}),
                "headers": cors_headers
            }

        table = dynamodb.Table(VEHICLES_TABLE)

        # Scan the table and filter by is_available = true
        response = table.scan(
            FilterExpression=Attr("is_available").eq(True)
        )

        available_vehicles = response.get("Items", [])

        return {
            "statusCode": 200,
            "body": json.dumps({"available_vehicles": available_vehicles}),
            "headers": cors_headers
        }

    except Exception as e:
        print("Error in get_available_vehicles:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": cors_headers
        }