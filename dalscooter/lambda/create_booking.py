import json
import uuid
import boto3
import datetime
import os
import logging

# Set up logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS clients
dynamodb = boto3.resource('dynamodb')
sqs = boto3.client('sqs')
ses = boto3.client('ses')  # ADD THIS LINE - SES client

# Environment variables
BOOKINGS_TABLE = os.environ.get('BOOKINGS_TABLE')
VEHICLES_TABLE = os.environ.get('VEHICLES_TABLE')
QUEUE_URL = os.environ.get('QUEUE_URL')
SOURCE_EMAIL = os.environ.get('SOURCE_EMAIL', 'nirbhaymeghpara123@gmail.com')
USER_DETAILS_TABLE = os.environ.get('USER_DETAILS_TABLE')

def lambda_handler(event, context):
    try:
        # Extract headers (case-insensitive handling)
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

        # Decode request body
        body = json.loads(event.get('body', '{}'))
        scooter_id = body.get('scooter_id')
        location = body.get('location')

        if not all([scooter_id, location]):
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing required fields: scooter_id, location"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Get user details for notification
        user_details = get_user_details(user_id)
        if not user_details:
            logger.warning(f"User details not found for user_id: {user_id}")

        # Generate times and booking ID
        start_time = datetime.datetime.utcnow().isoformat()
        created_at = datetime.datetime.utcnow().isoformat()
        booking_id = str(uuid.uuid4())

        booking_item = {
            "booking_id": booking_id,
            "user_id": user_id,
            "scooter_id": scooter_id,
            "start_time": start_time,
            "end_time": None,  # Will be filled later in a separate Lambda
            "location": location,
            "status": "CONFIRMED",
            "created_at": created_at
        }

        # Save booking
        bookings_table = dynamodb.Table(BOOKINGS_TABLE)
        bookings_table.put_item(Item=booking_item)
        logger.info(f"Booking created successfully: {booking_id}")

        # Mark vehicle as unavailable
        vehicles_table = dynamodb.Table(VEHICLES_TABLE)
        vehicles_table.update_item(
            Key={"vehicle_id": scooter_id},
            UpdateExpression="SET is_available = :false",
            ExpressionAttributeValues={":false": False}
        )
        logger.info(f"Vehicle {scooter_id} marked as unavailable")

        # Send to SQS
        sqs.send_message(
            QueueUrl=QUEUE_URL,
            MessageBody=json.dumps(booking_item)
        )
        logger.info(f"Booking message sent to SQS: {booking_id}")

        # Send booking confirmation notification
        if user_details:  # REMOVED SNS_TOPIC_ARN CHECK
            try:
                send_booking_confirmation(user_details, booking_item)
                logger.info(f"Booking confirmation email sent for booking: {booking_id}")
            except Exception as e:
                logger.error(f"Failed to send booking confirmation email: {str(e)}")
                # Don't fail the booking if email fails

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Booking successful",
                "booking_id": booking_id,
                "start_time": start_time,
                "location": location,
                "scooter_id": scooter_id,
                "status": "CONFIRMED"
            }),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

    except Exception as e:
        logger.error(f"Error during booking creation: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

def get_user_details(user_id):
    """Get user details from DynamoDB"""
    try:
        if not USER_DETAILS_TABLE:
            logger.warning("USER_DETAILS_TABLE environment variable not set")
            return None
            
        user_table = dynamodb.Table(USER_DETAILS_TABLE)
        response = user_table.get_item(Key={'userId': user_id})
        
        if 'Item' in response:
            return response['Item']
        else:
            logger.warning(f"User not found in database: {user_id}")
            return None
            
    except Exception as e:
        logger.error(f"Error retrieving user details: {str(e)}")
        return None

def send_booking_confirmation(user_details, booking_details):
    """Send booking confirmation email via SES"""
    user_email = user_details.get('email', '')
    user_name = user_details.get('fullName', 'Valued Customer')
    
    if not user_email:
        logger.warning("User email not found, skipping notification")
        return
    
    try:
        # Format the start time nicely
        try:
            start_datetime = datetime.datetime.fromisoformat(booking_details['start_time'].replace('Z', '+00:00'))
            formatted_start_time = start_datetime.strftime('%B %d, %Y at %I:%M %p UTC')
        except:
            formatted_start_time = booking_details.get('start_time', 'Now')
        
        # Create beautiful HTML email
        html_content = f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Booking Confirmed - DALScooter</title>
            <style>
                * {{
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }}
                
                body {{
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 20px;
                }}
                
                .email-container {{
                    max-width: 600px;
                    margin: 0 auto;
                    background: #ffffff;
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }}
                
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 40px 30px;
                    text-align: center;
                }}
                
                .header h1 {{
                    font-size: 2.5em;
                    margin-bottom: 10px;
                }}
                
                .header p {{
                    font-size: 1.2em;
                    opacity: 0.9;
                }}
                
                .content {{
                    padding: 40px 30px;
                }}
                
                .greeting {{
                    font-size: 1.3em;
                    color: #2c3e50;
                    margin-bottom: 20px;
                }}
                
                .booking-card {{
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    border-radius: 15px;
                    padding: 30px;
                    margin: 30px 0;
                    border-left: 5px solid #667eea;
                }}
                
                .booking-card h3 {{
                    color: #2c3e50;
                    margin-bottom: 20px;
                    font-size: 1.4em;
                }}
                
                .detail-row {{
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 15px;
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    margin-bottom: 10px;
                }}
                
                .status-badge {{
                    background: linear-gradient(135deg, #28a745, #20c997);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 0.9em;
                }}
                
                .footer {{
                    background: #2c3e50;
                    color: white;
                    padding: 30px;
                    text-align: center;
                }}
                
                .footer p {{
                    margin-bottom: 10px;
                }}
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <h1>🎉 Booking Confirmed!</h1>
                    <p>Your DALScooter is ready for you</p>
                </div>
                
                <div class="content">
                    <div class="greeting">Hi {user_name}! 👋</div>
                    <p>Great news! Your scooter booking has been successfully confirmed. Get ready for an amazing ride!</p>
                    
                    <div class="booking-card">
                        <h3>📋 Your Booking Details</h3>
                        
                        <div class="detail-row">
                            <span>🆔 Booking ID</span>
                            <span>{booking_details.get('booking_id', 'N/A')}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span>🛴 Scooter ID</span>
                            <span>{booking_details.get('scooter_id', 'N/A')}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span>📍 Location</span>
                            <span>{booking_details.get('location', 'N/A')}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span>⏰ Start Time</span>
                            <span>{formatted_start_time}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span>📊 Status</span>
                            <span class="status-badge">✅ Confirmed</span>
                        </div>
                    </div>
                </div>
                
                <div class="footer">
                    <p>Have a safe and fun ride! 🛴💨</p>
                    <p>Thank you for choosing DALScooter</p>
                    <p><em>This is an automated message. Please do not reply to this email.</em></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        # Plain text version
        plain_text = f"""
        🎉 BOOKING CONFIRMED - DALScooter
        
        Hi {user_name}!
        
        Your scooter booking has been successfully confirmed.
        
        📋 BOOKING DETAILS:
        • Booking ID: {booking_details.get('booking_id', 'N/A')}
        • Scooter ID: {booking_details.get('scooter_id', 'N/A')}
        • Location: {booking_details.get('location', 'N/A')}
        • Start Time: {formatted_start_time}
        • Status: ✅ CONFIRMED
        
        Have a safe and fun ride! 🛴💨
        Thank you for choosing DALScooter!
        """
        
        # Send email using SES
        ses.send_email(
            Source=SOURCE_EMAIL,
            Destination={'ToAddresses': [user_email]},
            Message={
                'Subject': {'Data': f'🛴 DALScooter - Booking Confirmed #{booking_details.get("booking_id", "")[:8]}'},
                'Body': {
                    'Html': {'Data': html_content},
                    'Text': {'Data': plain_text}
                }
            }
        )
        
        logger.info(f"Booking confirmation email sent successfully to: {user_email}")
        
    except Exception as e:
        logger.error(f"Failed to send booking confirmation email: {str(e)}")
        # Don't raise the exception - we don't want to fail booking if email fails
        pass