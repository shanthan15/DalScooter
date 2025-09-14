import json
import boto3
import uuid
from datetime import datetime
from decimal import Decimal
import logging

# Configure logging for the Lambda function
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS DynamoDB and Comprehend clients
dynamodb = boto3.resource('dynamodb')
comprehend = boto3.client('comprehend')

# Load DynamoDB table name from environment variable (default to 'Feedback' if not found)
import os
FEEDBACK_TABLE = os.environ.get('FEEDBACK_TABLE', 'Feedback')

def lambda_handler(event, context):
    """
    Entry point for Lambda function triggered on feedback submission.

    Expected headers:
    - Authorization: Bearer <token>
    - user_id: Unique identifier of the user
    - user_type: CUSTOMER or FRANCHISE

    Expected body (JSON):
    {
        "booking_id": "string",
        "rating": 1-5,
        "message": "string" (optional)
    }
    """

    # Log the incoming event for debugging
    logger.info(f"Received event: {json.dumps(event)}")
    
    try:
        # Extract relevant headers
        headers = event.get('headers', {})
        user_id = headers.get('user_id')
        user_type = headers.get('user_type')
        authorization = headers.get('Authorization', '')
        
        # Validate required authentication-related headers
        if not user_id or not user_type or not authorization.startswith('Bearer '):
            return create_response(401, {'error': 'Missing or invalid authentication headers'})
        
        # Parse the request body safely
        if 'body' in event:
            if isinstance(event['body'], str):
                body = json.loads(event['body'])  # Convert string to dict
            else:
                body = event['body']
        else:
            body = event
        
        # Extract fields from the parsed body
        booking_id = body.get('booking_id')
        rating = body.get('rating')
        message = body.get('message', '')  # Default to empty string if not provided
        
        # Validate the extracted feedback data
        validation_error = validate_feedback_data(user_id, booking_id, rating, message)
        if validation_error:
            return create_response(400, {'error': validation_error})
        
        # Generate a unique feedback ID and timestamp
        feedback_id = f"fb-{str(uuid.uuid4())}"
        created_at = datetime.utcnow().isoformat() + 'Z'
        
        # Run sentiment analysis on the feedback message using Amazon Comprehend
        sentiment_data = analyze_sentiment(message)
        
        # Construct feedback record to store in DynamoDB
        feedback_record = {
            'feedback_id': feedback_id,
            'user_id': user_id,
            'booking_id': booking_id,
            'rating': Decimal(str(rating)),  # Ensure rating is stored as Decimal (required for DynamoDB)
            'message': message,
            'created_at': created_at,
            'sentiment': sentiment_data['sentiment'],
            'sentiment_scores': sentiment_data['sentiment_scores'],
            'status': 'active'
        }
        
        # Save feedback record to DynamoDB
        success = store_in_dynamodb(feedback_record)
        if not success:
            return create_response(500, {'error': 'Failed to store feedback in database'})
        
        # Log success and return response
        logger.info(f"Feedback submitted successfully: {feedback_id}")
        
        return create_response(200, {
            'message': 'Feedback submitted successfully',
            'feedback_id': feedback_id,
            'sentiment': sentiment_data['sentiment'],
            'created_at': created_at
        })
        
    except json.JSONDecodeError as e:
        # Handle case where request body is not valid JSON
        logger.error(f"JSON decode error: {str(e)}")
        return create_response(400, {'error': 'Invalid JSON format in request body'})
    
    except Exception as e:
        # Catch-all for any other unexpected runtime error
        logger.error(f"Unexpected error: {str(e)}")
        return create_response(500, {
            'error': 'Internal server error',
            'message': 'An unexpected error occurred while processing your feedback'
        })

def validate_feedback_data(user_id, booking_id, rating, message):
    """
    Validates the input fields from the request.
    Returns an error message string if validation fails, else returns None.
    """

    # Check required fields
    if not user_id:
        return 'user_id is required in headers'
    if not booking_id:
        return 'booking_id is required'
    if rating is None:
        return 'rating is required'

    # Validate rating is an integer between 1 and 5
    try:
        rating_int = int(rating)
        if not (1 <= rating_int <= 5):
            return 'rating must be between 1 and 5'
    except (ValueError, TypeError):
        return 'rating must be a valid integer between 1 and 5'

    # Validate field lengths
    if len(user_id) > 100:
        return 'user_id is too long (max 100 characters)'
    if len(booking_id) > 100:
        return 'booking_id is too long (max 100 characters)'
    if len(message) > 2000:
        return 'message is too long (max 2000 characters)'

    return None  # No validation errors

def analyze_sentiment(text):
    """
    Uses Amazon Comprehend to detect sentiment of the input text.
    Returns a dictionary with the sentiment label and confidence scores.
    """

    try:
        # If message is empty, return default neutral sentiment
        if not text or len(text.strip()) == 0:
            return {
                'sentiment': 'NEUTRAL',
                'sentiment_scores': {
                    'Positive': Decimal('0.0'),
                    'Negative': Decimal('0.0'),
                    'Neutral': Decimal('1.0'),
                    'Mixed': Decimal('0.0')
                }
            }
        
        # Amazon Comprehend supports input size up to 5000 bytes. Truncate if necessary.
        if len(text.encode('utf-8')) > 5000:
            text = text[:4000]  # Truncate to avoid exceeding the byte limit
        
        # Call Comprehend sentiment analysis API
        response = comprehend.detect_sentiment(
            Text=text,
            LanguageCode='en'
        )
        
        # Convert float scores to Decimal for DynamoDB compatibility
        sentiment_scores = {}
        for key, value in response['SentimentScore'].items():
            sentiment_scores[key] = Decimal(str(value))

        return {
            'sentiment': response['Sentiment'],
            'sentiment_scores': sentiment_scores
        }
        
    except Exception as e:
        # Handle sentiment analysis failure gracefully
        logger.warning(f"Sentiment analysis failed: {str(e)}")
        return {
            'sentiment': 'UNKNOWN',
            'sentiment_scores': {
                'Positive': Decimal('0.0'),
                'Negative': Decimal('0.0'),
                'Neutral': Decimal('0.0'),
                'Mixed': Decimal('0.0')
            }
        }

def store_in_dynamodb(feedback_record):
    """
    Stores the feedback data in the DynamoDB table.
    Returns True if successful, False otherwise.
    """

    try:
        table = dynamodb.Table(FEEDBACK_TABLE)
        table.put_item(Item=feedback_record)
        logger.info(f"Successfully stored feedback in DynamoDB: {feedback_record['feedback_id']}")
        return True
        
    except Exception as e:
        logger.error(f"Error storing in DynamoDB: {str(e)}")
        return False

# Note: S3 functionality was removed due to authentication issues

def convert_decimals_to_float(obj):
    """
    Helper function to convert Decimal types (used by DynamoDB) to float,
    for safe JSON serialization if needed.
    """

    if isinstance(obj, dict):
        return {k: convert_decimals_to_float(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_decimals_to_float(v) for v in obj]
    elif isinstance(obj, Decimal):
        return float(obj)
    else:
        return obj

def create_response(status_code, body):
    """
    Constructs a standard API Gateway HTTP response with CORS headers.
    """

    cors_headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, user_id, user_type, x-api-key, Origin, Accept, User-Agent, Referer, sec-ch-ua, sec-ch-ua-mobile, sec-ch-ua-platform",
        "Access-Control-Allow-Credentials": "false"
    }
    
    return {
        'statusCode': status_code,
        'headers': cors_headers,
        'body': json.dumps(body, default=str)
    }
