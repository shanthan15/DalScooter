import json
import boto3
import os

dynamodb = boto3.client('dynamodb')
VEHICLES_TABLE = os.environ.get('VEHICLES_TABLE')
OWNER_ID_INDEX = 'owner_id-index'  # GSI for querying by owner_id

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
        
        # Extract user_id and user_type from headers
        headers = event.get("headers", {})
        user_id = headers.get("user_id")
        user_type = headers.get("user_type")
        
        if not user_id or user_type != "FRANCHISE":
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "Access denied: Only franchise users can view their vehicles."}),
                "headers": cors_headers
            }
        
        # Query using GSI on owner_id
        response = dynamodb.query(
            TableName=VEHICLES_TABLE,
            IndexName=OWNER_ID_INDEX,
            KeyConditionExpression="owner_id = :oid",
            ExpressionAttributeValues={":oid": {"S": user_id}}
        )
        
        vehicles = [
            {k: list(v.values())[0] for k, v in item.items()}
            for item in response.get("Items", [])
        ]
        
        return {
            "statusCode": 200,
            "body": json.dumps({"vehicles": vehicles}),
            "headers": cors_headers
        }
        
    except Exception as e:
        print("Error:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": cors_headers
        }