import json
import boto3
import os
from datetime import datetime

dynamodb = boto3.resource('dynamodb')
BOOKINGS_TABLE = os.environ.get('BOOKINGS_TABLE')

def lambda_handler(event, context):
    try:
        # Extract booking ID from Lex V2 slots
        booking_id = (
            event.get('sessionState', {})
                 .get('intent', {})
                 .get('slots', {})
                 .get('booking_id', {})
                 .get('value', {})
                 .get('interpretedValue')
        )

        if not booking_id:
            raise ValueError("Booking ID not provided.")

        # Query DynamoDB
        table = dynamodb.Table(BOOKINGS_TABLE)
        response = table.get_item(Key={'booking_id': booking_id})
        item = response.get('Item')

        if not item:
            message = f"Booking with ID {booking_id} was not found."
        else:
            scooter_id = item.get('scooter_id', 'N/A')
            start_time = item.get('start_time', 'N/A')
            end_time = item.get('end_time', None)

            # Calculate duration in minutes if both times exist
            if start_time != 'N/A' and end_time:
                try:
                    dt_start = datetime.fromisoformat(start_time)
                    dt_end = datetime.fromisoformat(end_time)
                    minutes = int((dt_end - dt_start).total_seconds() / 60)
                    duration = f"{minutes} minutes"
                except Exception:
                    duration = "Invalid time format"
            else:
                duration = "N/A"

            # Construct response message
            message = (
                f"• Scooter ID   : {scooter_id}\n"
                f"• Start Time   : {start_time}\n"
                f"• Duration     : {duration}"
            )

        return {
            "sessionState": {
                "dialogAction": {
                    "type": "Close"
                },
                "intent": {
                    "name": "GetBookingDetails",
                    "state": "Fulfilled"
                }
            },
            "messages": [
                {
                    "contentType": "PlainText",
                    "content": message
                }
            ]
        }

    except Exception as e:
        print("Error:", str(e))
        return {
            "sessionState": {
                "dialogAction": {
                    "type": "Close"
                },
                "intent": {
                    "name": "GetBookingDetails",
                    "state": "Failed"
                }
            },
            "messages": [
                {
                    "contentType": "PlainText",
                    "content": "Unable to retrieve booking details. Please try again later."
                }
            ]
        }
