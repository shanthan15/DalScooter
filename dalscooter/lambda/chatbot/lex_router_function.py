import boto3
import os
import json

# Initialize AWS Lambda client
lambda_client = boto3.client('lambda')

# Environment variables for routing
SUBMIT_CONCERN_FUNCTION = os.environ.get('SUBMIT_CONCERN_FUNCTION_ARN')
GET_BOOKING_DETAILS_FUNCTION = os.environ.get('GET_BOOKING_DETAILS_FUNCTION_ARN')
APP_NAVIGATION_HELP_FUNCTION = os.environ.get('APP_NAVIGATION_HELP_FUNCTION_ARN')

def lambda_handler(event, context):
    try:
        # Determine the intent name from Lex event
        intent_name = event.get('sessionState', {}).get('intent', {}).get('name', '')

        if not intent_name:
            raise ValueError("Intent name not found in request")

        # Map intent to corresponding Lambda ARN
        intent_lambda_map = {
            'SubmitConcern': SUBMIT_CONCERN_FUNCTION,
            'GetBookingDetails': GET_BOOKING_DETAILS_FUNCTION,
            'AppNavigationHelp': APP_NAVIGATION_HELP_FUNCTION
        }

        # Find the matching Lambda ARN
        target_lambda_arn = intent_lambda_map.get(intent_name)
        if not target_lambda_arn:
            return _error_response(
                intent_name,
                f"No Lambda function mapped for intent: {intent_name}"
            )

        # Invoke the target intent Lambda
        response = lambda_client.invoke(
            FunctionName=target_lambda_arn,
            InvocationType='RequestResponse',
            Payload=json.dumps(event)
        )

        response_payload = json.load(response['Payload'])
        return response_payload

    except Exception as e:
        print("Router Error:", str(e))
        return _error_response("Unknown", "Sorry, something went wrong while processing your request.")

def _error_response(intent_name, message):
    return {
        "sessionState": {
            "dialogAction": {"type": "Close"},
            "intent": {
                "name": intent_name,
                "state": "Failed"
            }
        },
        "messages": [
            {
                "contentType": "PlainText",
                "content": message
            }
        ]
    }
