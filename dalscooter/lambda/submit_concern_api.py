import json
import boto3
import uuid
import datetime
import os
import random
import logging

# Set up logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS clients
dynamodb = boto3.resource('dynamodb')
ses = boto3.client('ses')

# Environment variables
CUSTOMER_CONCERNS_TABLE = os.environ.get('CUSTOMER_CONCERNS_TABLE', 'customer_concerns')
USER_DETAILS_TABLE = os.environ.get('USER_DETAILS_TABLE')
SOURCE_EMAIL = os.environ.get('SOURCE_EMAIL', 'nirbhaymeghpara123@gmail.com')

def lambda_handler(event, context):
    try:
        logger.info(f"Incoming event: {json.dumps(event, indent=2)}")

        # Extract headers (case-insensitive handling)
        headers = event.get('headers', {})
        user_id = headers.get('user_id') or headers.get('User-Id')
        user_type = headers.get('user_type') or headers.get('User-Type')

        if not user_id:
            return {
                "statusCode": 401,
                "body": json.dumps({"error": "Unauthorized - missing user_id in headers"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Parse request body
        body = json.loads(event.get('body', '{}'))
        booking_id = body.get('booking_id')
        concern_message = body.get('message')

        if not all([booking_id, concern_message]):
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing required fields: booking_id and message"}),
                "headers": {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": True
                }
            }

        # Generate concern ID and timestamp
        concern_id = str(uuid.uuid4())
        timestamp = datetime.datetime.utcnow().isoformat()

        # Store concern in DynamoDB
        table = dynamodb.Table(CUSTOMER_CONCERNS_TABLE)
        table.put_item(
            Item={
                'concern_id': concern_id,
                'user_id': user_id,
                'booking_id': booking_id,
                'message': concern_message,
                'timestamp': timestamp
            }
        )

        logger.info(f"Concern stored successfully: {concern_id}")

        # Send email notification to franchise
        try:
            send_concern_notification_to_franchise(
                concern_id=concern_id,
                booking_id=booking_id,
                concern_message=concern_message,
                timestamp=timestamp,
                user_id=user_id
            )
            logger.info("Franchise notification sent successfully")
        except Exception as email_error:
            logger.error(f"Failed to send franchise notification: {email_error}")
            # Don't fail the main process if email fails

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Concern submitted successfully",
                "concern_id": concern_id,
                "timestamp": timestamp
            }),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }

    except Exception as e:
        logger.error(f"Error submitting concern: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Internal server error"}),
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": True
            }
        }


def get_random_franchise_user():
    """Fetch a random franchise user from the user details table"""
    try:
        if not USER_DETAILS_TABLE:
            logger.warning("USER_DETAILS_TABLE environment variable not set")
            return None

        user_table = dynamodb.Table(USER_DETAILS_TABLE)
        
        # Scan for users with userType = 'franchise' (adjust the field name if different)
        response = user_table.scan(
            FilterExpression=boto3.dynamodb.conditions.Attr('userType').eq('franchise') | 
                           boto3.dynamodb.conditions.Attr('userType').eq('FRANCHISE')
        )
        
        franchise_users = response.get('Items', [])
        
        if not franchise_users:
            logger.warning("No franchise users found in the database")
            return None
        
        # Select a random franchise user
        selected_franchise = random.choice(franchise_users)
        logger.info(f"Selected franchise user: {selected_franchise.get('email', 'N/A')}")
        
        return selected_franchise
        
    except Exception as e:
        logger.error(f"Error fetching franchise user: {e}")
        return None


def send_concern_notification_to_franchise(concern_id, booking_id, concern_message, timestamp, user_id):
    """Send concern notification email to a random franchise operator"""
    try:
        # Get a random franchise user
        franchise_user = get_random_franchise_user()
        
        if not franchise_user:
            logger.warning("No franchise user available to send notification")
            return
        
        franchise_email = franchise_user.get('email')
        franchise_name = franchise_user.get('fullName', 'Franchise Operator')
        
        if not franchise_email:
            logger.warning("Franchise user has no email address")
            return
        
        # Format timestamp for display
        try:
            dt = datetime.datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
            formatted_time = dt.strftime('%B %d, %Y at %H:%M UTC')
        except:
            formatted_time = timestamp
        
        # Create email content
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; color: #333; background: #f8f9fa; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #dc3545; color: white; padding: 20px; text-align: center; }}
                .content {{ background: white; padding: 20px; }}
                .alert {{ font-size: 20px; color: #dc3545; margin-bottom: 15px; }}
                .details {{ background: #f8f9fa; padding: 15px; margin: 15px 0; border-left: 3px solid #dc3545; }}
                .concern-box {{ background: #fff3cd; padding: 15px; margin: 15px 0; border: 1px solid #ffeaa7; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; }}
                .priority {{ background: #dc3545; color: white; padding: 3px 8px; border-radius: 12px; font-size: 11px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚨 New Customer Concern</h1>
                    <p>Immediate attention required</p>
                </div>
                <div class="content">
                    <div class="alert">Hi {franchise_name}! 👋</div>
                    <p>A customer has submitted a new concern through the web portal that requires your attention.</p>
                    
                    <div class="details">
                        <h3>📋 Concern Details:</h3>
                        <p><strong>Concern ID:</strong> {concern_id}</p>
                        <p><strong>Customer ID:</strong> {user_id}</p>
                        <p><strong>Booking ID:</strong> {booking_id}</p>
                        <p><strong>Submitted:</strong> {formatted_time}</p>
                        <p><span class="priority">HIGH PRIORITY</span></p>
                    </div>
                    
                    <div class="concern-box">
                        <h3>💬 Customer Message:</h3>
                        <p><em>"{concern_message}"</em></p>
                    </div>
                    
                    <div class="details">
                        <h3>⚡ Next Steps:</h3>
                        <ol>
                            <li>Review the concern details above</li>
                            <li>Contact the customer as soon as possible</li>
                            <li>Resolve the issue and document the resolution</li>
                            <li>Follow up to ensure customer satisfaction</li>
                        </ol>
                    </div>
                    
                    <p><strong>Please respond to this concern within 2 hours to maintain our service quality standards.</strong></p>
                    
                    <div class="footer">
                        <p>DALScooter Support System 🛴</p>
                        <p><em>This is an automated notification. Please do not reply to this email.</em></p>
                    </div>
                </div>
            </div>
        </body>
        </html>
        """
        
        plain_text = f"""
        🚨 NEW CUSTOMER CONCERN - IMMEDIATE ATTENTION REQUIRED
        
        Hi {franchise_name}!
        
        A customer has submitted a concern through the web portal that needs your attention.
        
        CONCERN DETAILS:
        • Concern ID: {concern_id}
        • Customer ID: {user_id}
        • Booking ID: {booking_id}
        • Submitted: {formatted_time}
        • Priority: HIGH
        
        CUSTOMER MESSAGE:
        "{concern_message}"
        
        NEXT STEPS:
        1. Review the concern details
        2. Contact the customer ASAP
        3. Resolve and document the issue
        4. Follow up for satisfaction
        
        Please respond within 2 hours to maintain service standards.
        
        DALScooter Support System 🛴
        """
        
        # Send email
        ses.send_email(
            Source=SOURCE_EMAIL,
            Destination={'ToAddresses': [franchise_email]},
            Message={
                'Subject': {'Data': f'🚨 URGENT: Customer Concern #{concern_id[-8:]} - Booking {booking_id}'},
                'Body': {
                    'Html': {'Data': html_content},
                    'Text': {'Data': plain_text}
                }
            }
        )
        
        logger.info(f"Concern notification sent successfully to franchise: {franchise_email}")
        
    except Exception as e:
        logger.error(f"Failed to send concern notification: {e}")
        raise e
