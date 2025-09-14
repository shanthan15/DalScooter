import json
import boto3
import os

# Initialize DynamoDB resource
dynamodb = boto3.resource('dynamodb')

# Retrieve the DynamoDB table name from environment variables
VEHICLES_TABLE = os.environ.get('VEHICLES_TABLE')

def lambda_handler(event, context):
    try:
        # Extract user information from the request headers
        headers = event.get("headers", {})
        user_id = headers.get("user_id")
        user_type = headers.get("user_type")

        # Only users with type 'FRANCHISE' are allowed to update vehicles
        if user_type != "FRANCHISE":
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "Access denied: Only franchise users can update vehicles."}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Parse the request body to extract vehicle_id and update fields
        body = json.loads(event.get("body", "{}"))
        vehicle_id = body.get("vehicle_id")
        update_fields = body.get("updates", {})

        # Validate that both vehicle_id and update fields are provided
        if not vehicle_id or not update_fields:
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing vehicle_id or update fields"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Reference to the DynamoDB table
        table = dynamodb.Table(VEHICLES_TABLE)

        # Check if the vehicle exists and belongs to the requesting user
        existing = table.get_item(Key={"vehicle_id": vehicle_id})
        if 'Item' not in existing or existing['Item'].get("owner_id") != user_id:
            return {
                "statusCode": 403,
                "body": json.dumps({"error": "You can only update your own vehicles"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Construct DynamoDB UpdateExpression, ExpressionAttributeNames, and ExpressionAttributeValues
        update_expr = "SET " + ", ".join(f"#{k} = :{k}" for k in update_fields)
        expression_attr_names = {f"#{k}": k for k in update_fields}
        expression_attr_values = {f":{k}": v for k, v in update_fields.items()}

        # Perform the update operation in DynamoDB
        table.update_item(
            Key={"vehicle_id": vehicle_id},
            UpdateExpression=update_expr,
            ExpressionAttributeNames=expression_attr_names,
            ExpressionAttributeValues=expression_attr_values
        )

        # Return success response after update
        return {
            "statusCode": 200,
            "body": json.dumps({"message": "Vehicle updated successfully"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

    except Exception as e:
        # Catch and log any unexpected errors
        print("Error:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }
