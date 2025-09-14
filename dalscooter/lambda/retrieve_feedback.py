import json
import boto3
from boto3.dynamodb.conditions import Key
from decimal import Decimal
import logging

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS services
dynamodb = boto3.resource('dynamodb')

# Environment variables (will be set by CloudFormation)
import os
FEEDBACK_TABLE = os.environ.get('FEEDBACK_TABLE', 'Feedback')

def convert_decimals_to_float(data):
    """Convert Decimal types to float for JSON serialization"""
    if isinstance(data, list):
        return [convert_decimals_to_float(item) for item in data]
    elif isinstance(data, dict):
        return {key: convert_decimals_to_float(value) for key, value in data.items()}
    elif isinstance(data, Decimal):
        return float(data)
    else:
        return data

def create_response(status_code, body):
    """Create a properly formatted Lambda response"""
    # Using the same CORS headers format as working Lambda functions
    cors_headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, user_id, user_type, x-api-key, Origin, Accept, User-Agent, Referer, sec-ch-ua, sec-ch-ua-mobile, sec-ch-ua-platform",
        "Access-Control-Allow-Credentials": "false"
    }
    
    return {
        'statusCode': status_code,
        'headers': cors_headers,
        'body': json.dumps(body)
    }

def lambda_handler(event, context):
    """
    Lambda function to retrieve feedback data for DALScooter (aligned with team structure)
    
    Headers:
    - Authorization: Bearer token
    - user_id: string
    - user_type: CUSTOMER|FRANCHISE
    
    Query Parameters:
    - limit: integer (max results, default: 50)
    """
    
    logger.info(f"Received event: {json.dumps(event)}")
    
    try:
        # Log environment for debugging
        logger.info(f"Using table: {FEEDBACK_TABLE}")
        
        # Extract headers
        headers = event.get('headers', {})
        user_id = headers.get('user_id')
        user_type = headers.get('user_type')
        authorization = headers.get('Authorization', '')
        
        # Validate authentication headers
        if not user_id or not user_type or not authorization.startswith('Bearer '):
            return create_response(401, {'error': 'Missing or invalid authentication headers'})
        
        # Parse query parameters
        query_params = event.get('queryStringParameters') or {}
        limit = min(int(query_params.get('limit', 50)), 100)  # Cap at 100
        
        table = dynamodb.Table(FEEDBACK_TABLE)
        
        # Test table access
        try:
            table.load()
            logger.info(f"Successfully connected to table: {FEEDBACK_TABLE}")
        except Exception as table_error:
            logger.error(f"Error accessing table {FEEDBACK_TABLE}: {str(table_error)}")
            return create_response(500, {
                'error': 'Database connection error',
                'message': f'Could not access table: {FEEDBACK_TABLE}'
            })
        
        # Get all feedback (FRANCHISE can see all, CUSTOMER can see only their own)
        if user_type == 'FRANCHISE':
            result = get_all_feedback(table, limit)
        else:
            result = get_customer_feedback(table, user_id, limit)
        
        return create_response(200, result)
        
    except ValueError as e:
        logger.error(f"Validation error: {str(e)}")
        return create_response(400, {'error': str(e)})
        
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return create_response(500, {
            'error': 'Internal server error',
            'message': 'An error occurred while retrieving feedback'
        })

def get_all_feedback(table, limit):
    """Get all feedback for franchise users"""
    try:
        logger.info(f"Retrieving all feedback with limit: {limit}")
        
        response = table.scan(
            Limit=limit
        )
        
        items = response.get('Items', [])
        items = convert_decimals_to_float(items)
        
        # Calculate statistics
        total_count = len(items)
        if total_count == 0:
            return {
                'feedbacks': [],
                'total_count': 0,
                'average_rating': 0,
                'rating_distribution': {
                    '1': 0, '2': 0, '3': 0, '4': 0, '5': 0
                }
            }
        
        # Calculate average rating and distribution
        ratings = [item.get('rating', 0) for item in items]
        average_rating = sum(ratings) / len(ratings) if ratings else 0
        
        rating_distribution = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
        for rating in ratings:
            rating_str = str(int(rating))
            if rating_str in rating_distribution:
                rating_distribution[rating_str] += 1
        
        # Format feedback items
        formatted_feedbacks = []
        for item in items:
            formatted_feedbacks.append({
                'feedback_id': item.get('feedback_id'),
                'user_id': item.get('user_id'),
                'booking_id': item.get('booking_id'),
                'rating': item.get('rating'),
                'message': item.get('message'),
                'sentiment': item.get('sentiment'),
                'sentiment_scores': item.get('sentiment_scores'),
                'created_at': item.get('created_at'),
                'status': item.get('status')
            })
        
        # Sort by created_at (newest first)
        formatted_feedbacks.sort(
            key=lambda x: x.get('created_at') or '1970-01-01T00:00:00.000Z', 
            reverse=True
        )
        
        return {
            'feedbacks': formatted_feedbacks,
            'total_count': total_count,
            'average_rating': round(average_rating, 2),
            'rating_distribution': rating_distribution
        }
        
    except Exception as e:
        logger.error(f"Error getting all feedback: {str(e)}")
        raise

def get_customer_feedback(table, user_id, limit):
    """Get feedback for a specific customer"""
    try:
        logger.info(f"Retrieving feedback for user: {user_id}")
        
        response = table.query(
            IndexName='user_id-index',
            KeyConditionExpression=Key('user_id').eq(user_id),
            Limit=limit
        )
        
        items = response.get('Items', [])
        items = convert_decimals_to_float(items)
        
        # Calculate statistics for this customer
        total_count = len(items)
        if total_count == 0:
            return {
                'feedbacks': [],
                'total_count': 0,
                'average_rating': 0,
                'rating_distribution': {
                    '1': 0, '2': 0, '3': 0, '4': 0, '5': 0
                }
            }
        
        # Calculate average rating and distribution
        ratings = [item.get('rating', 0) for item in items]
        average_rating = sum(ratings) / len(ratings) if ratings else 0
        
        rating_distribution = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
        for rating in ratings:
            rating_str = str(int(rating))
            if rating_str in rating_distribution:
                rating_distribution[rating_str] += 1
        
        # Format feedback items
        formatted_feedbacks = []
        for item in items:
            formatted_feedbacks.append({
                'feedback_id': item.get('feedback_id'),
                'user_id': item.get('user_id'),
                'booking_id': item.get('booking_id'),
                'rating': item.get('rating'),
                'message': item.get('message'),
                'sentiment': item.get('sentiment'),
                'sentiment_scores': item.get('sentiment_scores'),
                'created_at': item.get('created_at'), 
                'status': item.get('status')
            })
        
        # Sort by created_at (newest first)
        formatted_feedbacks.sort(
            key=lambda x: x.get('created_at') or '1970-01-01T00:00:00.000Z', 
            reverse=True
        )
        
        return {
            'feedbacks': formatted_feedbacks,
            'total_count': total_count,
            'average_rating': round(average_rating, 2),
            'rating_distribution': rating_distribution
        }
        
    except Exception as e:
        logger.error(f"Error getting customer feedback: {str(e)}")
        raise
