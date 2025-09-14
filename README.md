🚲 DalScooter – Serverless Scooter Rental Platform
📑 Table of Contents

About the Project

Features

System Architecture

Dependencies

Build & Deployment

Testing & Performance

Future Enhancements

Contributors

References

📖 About the Project

DalScooter is a fully serverless scooter rental application built on AWS.
It delivers a seamless experience with:

Secure multi-factor authentication

Real-time notifications

AI-powered chatbot assistant

Booking management system

Sentiment-aware feedback collection

Data analytics dashboards



✨ Features
🔐 Secure Authentication

Multi-factor authentication using Cognito, DynamoDB, and custom Caesar cipher challenge

Session management with TTL tokens

SHA-256 encrypted security Q&A

📩 Notifications

AWS SNS for email alerts (registration, login, booking)

AWS SQS for event-driven workflows

💬 Virtual Assistant

Amazon Lex chatbot for booking queries, navigation, and concern submission

Lambda router for multiple intent handling

📨 Message Passing

Asynchronous communication between customers & operators using SNS + SQS

Conversation logs stored in DynamoDB

📊 Data Analytics & Visualization

AWS QuickSight dashboards (user, booking, sentiment trends)

Amazon Comprehend for sentiment analysis

🛵 Booking Management

Full booking lifecycle: request → confirm → ride → completion

Vehicle availability updates

Automated confirmation emails

⭐ Feedback System

Star ratings with optional comments

Sentiment detection (Positive, Negative, Neutral, Mixed)

Dashboard integration for operators

🌐 Frontend

React SPA hosted on S3 + CloudFront

Integrated chatbot and analytics dashboard

🏗 System Architecture

DalScooter follows a serverless, microservices-based AWS architecture:

Frontend: React (SPA) + S3 + CloudFront

Authentication: Cognito + Lambda + DynamoDB

Backend APIs: API Gateway + Lambda

Data Layer: DynamoDB + S3

Notifications & Messaging: SNS + SQS

AI Layer: Amazon Lex + Comprehend

Analytics Layer: QuickSight dashboards

Monitoring: CloudWatch

📦 Dependencies
🖥️ Frontend

React.js

Bootstrap / Tailwind

Axios

AWS SDK

⚙️ Backend

AWS Lambda

AWS Cognito

AWS DynamoDB

AWS SNS / SQS

Amazon Lex

Amazon Comprehend

AWS QuickSight

🚀 Build & Deployment
🔧 Backend (AWS CloudFormation + Lambda)

Clone the repo

git clone https://github.com/shanthan15/DalScooter.git
cd DalScooter


Deploy backend with CloudFormation

aws cloudformation deploy \
  --template-file infrastructure.yaml \
  --stack-name DalScooterStack \
  --capabilities CAPABILITY_NAMED_IAM

🌐 Frontend (React)

Navigate to frontend folder

cd frontend


Install dependencies

npm install


Build project

npm run build


Deploy to S3

aws s3 sync build/ s3://<your-s3-bucket-name> --delete


Access app via CloudFront distribution URL

🧪 Testing & Performance

Authentication: MFA validated across all login flows

Booking: Handles success & failure scenarios

Chatbot: Accurate intent recognition with fallback handling

Feedback: Validation & sentiment detection confirmed

Performance Metrics:

Lambda avg. response: 250ms

DynamoDB query: <50ms

Frontend load: ~1.8s

Chatbot response: <1s

📈 Future Enhancements

📱 Mobile App (React Native)

🗺️ Real-time GPS Tracking

💳 Payment Integration (Stripe/PayPal)

🤖 Predictive ML Analytics

🔐 IoT-enabled smart locks

👨‍💻 Contributors

Abu Kalam Babuji Sadiq Basha

Nirbhay Meghpara

Sai Kumar Mamidala

Shanthan Reddy Nandhi
