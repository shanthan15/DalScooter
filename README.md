🚲 DalScooter – Serverless Scooter Rental Platform

DalScooter is a fully serverless application built on AWS that enables secure and scalable scooter rentals. The platform supports multi-factor authentication, real-time notifications, chatbot assistance, booking management, sentiment-aware feedback, and analytics dashboards, all integrated within a React-based frontend.



📌 Features

🔐 Secure Authentication

Multi-factor authentication (Cognito, DynamoDB, custom Caesar cipher challenge).

Session management with TTL-based tokens.

SHA-256 encrypted security Q&A.

📩 Notifications

AWS SNS for email alerts on registration, login, and bookings.

AWS SQS for event-driven workflows.

💬 Virtual Assistant

Amazon Lex chatbot for booking queries, navigation help, and concern submission.

Lambda router for multi-intent handling.

📨 Message Passing

Asynchronous communication between customers and franchise operators using SNS + SQS.

Conversation logs stored in DynamoDB.

📊 Data Analytics & Visualization

AWS QuickSight dashboards for user, booking, and sentiment trends.

Amazon Comprehend for sentiment analysis of customer feedback.

🛵 Booking Management

End-to-end booking lifecycle (request → confirm → ride start → completion).

Real-time vehicle availability updates.

Automated email confirmations.

⭐ Feedback System

Star ratings with optional comments.

Automatic sentiment detection (Positive, Negative, Neutral, Mixed).

Franchise dashboard integration.

🌐 Frontend

Responsive React-based SPA hosted on AWS S3 + CloudFront.

Integrated chatbot, role-based access, and embedded analytics.

🏗️ System Architecture

DalScooter follows a serverless, microservices-based architecture on AWS:

Frontend: React (SPA) + S3 + CloudFront

Authentication: Cognito + Lambda + DynamoDB (MFA)

Backend APIs: API Gateway + Lambda

Data Layer: DynamoDB + S3

Notifications & Messaging: SNS + SQS

AI Layer: Amazon Lex + Amazon Comprehend

Analytics Layer: QuickSight (dashboards)

Monitoring: CloudWatch

(Insert architecture diagram here if available)

🧪 Testing & Performance

Authentication: MFA validated for all login flows.

Booking: Success and failure scenarios handled.

Chatbot: Accurate intent recognition and error handling.

Feedback: Validation + sentiment detection confirmed.

Performance Metrics:

Lambda avg. response: 250 ms

DynamoDB queries: <50 ms

Frontend load time: ~1.8 s

Chatbot responses: <1 s

🚀 Deployment

Clone the repository:

git clone https://github.com/shanthan15/DalScooter.git
cd DalScooter


Deploy backend using CloudFormation:

aws cloudformation deploy \
  --template-file infrastructure.yaml \
  --stack-name DalScooterStack \
  --capabilities CAPABILITY_NAMED_IAM


Deploy frontend:

cd frontend
npm install
npm run build
aws s3 sync build/ s3://<your-s3-bucket-name> --delete


Access the app via the CloudFront distribution URL.

📈 Future Enhancements

📱 Mobile app (React Native).

🗺️ Real-time GPS tracking of scooters.

💳 Payment integration (Stripe/PayPal).

🤖 Predictive ML models for demand forecasting.

🔐 IoT-enabled smart locks for scooters.

👨‍💻 Contributors

Abu Kalam Babuji Sadiq Basha

Nirbhay Meghpara

Sai Kumar Mamidala

Shanthan Reddy Nandhi
