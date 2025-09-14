import json

def lambda_handler(event, context):
    try:
        question = event.get("inputTranscript", "").lower().strip()
        print("User question:", question)  # For debugging

        # Define keyword triggers for common topics
        response_map = {
            "register": "To register, go to the Register page in our app and provide your details and mobile verification.",
            "book scooter": "To book a scooter, log in, find a nearby vehicle, and tap 'Book Now'.",
            "view bookings": "Your current and past bookings are available under the 'My Bookings' section."
        }

        # Default fallback
        answer = "I'm sorry, I couldn't understand your question."

        # Match based on presence of all keywords
        for key, msg in response_map.items():
            keywords = key.split()
            if all(word in question for word in keywords):
                answer = msg
                break

        return {
            "sessionState": {
                "dialogAction": {
                    "type": "Close"
                },
                "intent": {
                    "name": event.get("sessionState", {}).get("intent", {}).get("name", "AppNavigationHelp"),
                    "state": "Fulfilled"
                }
            },
            "messages": [
                {
                    "contentType": "PlainText",
                    "content": answer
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
                    "name": "AppNavigationHelp",
                    "state": "Failed"
                }
            },
            "messages": [
                {
                    "contentType": "PlainText",
                    "content": "An error occurred while processing your request."
                }
            ]
        }
