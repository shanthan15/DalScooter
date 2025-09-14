import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/FloatingChatbot.css';
import AWS from 'aws-sdk';
import awsConfig from '../config/aws-config';

// Configure AWS SDK using imported config
const { botId: BOT_ID, botAliasId: BOT_ALIAS_ID, region: AWS_REGION } = awsConfig.lex;

// Configure AWS SDK
AWS.config.update({
  region: AWS_REGION,
  // For development only. In production, use proper authentication methods:
  // - Cognito Identity Pool
  // - Amplify 
  // - API Gateway + Lambda authorizer
  credentials: new AWS.Credentials(
    process.env.REACT_APP_AWS_ACCESS_KEY_ID,
    process.env.REACT_APP_AWS_SECRET_ACCESS_KEY
  )
});

// Initialize the Lex Runtime V2 service object
const lexRuntimeV2 = new AWS.LexRuntimeV2();

const FloatingChatbot = () => {
  const { isAuthenticated, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm DAL, your virtual scooter assistant. How can I help you today?",
      isBot: true,
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);
  
  // Generate a unique session ID when component mounts
  useEffect(() => {
    // Generate a random session ID for the user
    // In production, you might want to use the user's ID if authenticated
    const newSessionId = isAuthenticated && user?.id 
      ? user.id 
      : `anonymous-${Math.random().toString(36).substring(2, 15)}`;
    setSessionId(newSessionId);
  }, [isAuthenticated, user]);

  const simulateTyping = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 1000 + Math.random() * 2000); // Random delay between 1-3 seconds
  };

  const getBotResponse = async (userMessage) => {
    try {
      // Prepare the request parameters for Amazon Lex V2
      const params = {
        botId: BOT_ID,
        botAliasId: BOT_ALIAS_ID,
        localeId: awsConfig.lex.localeId,
        sessionId: sessionId,
        text: userMessage
      };

      // Add user-specific session attributes if authenticated
      if (isAuthenticated && user) {
        params.sessionState = {
          sessionAttributes: {
            userId: user.id,
            userName: user.name || '',
            userEmail: user.email || '',
            isAuthenticated: 'true'
          }
        };
      }

      console.log('Sending to Lex:', params);

      // Send the message to Amazon Lex V2
      const response = await lexRuntimeV2.recognizeText(params).promise();
      console.log('Received from Lex:', response);

      // Extract the messages from the response
      let botResponse = '';
      
      // Extract messages from Lex response
      if (response.messages && response.messages.length > 0) {
        // Concatenate all message contents
        botResponse = response.messages.map(msg => msg.content).join('\n');
      } else {
        botResponse = "I didn't understand that. Could you please try again?";
      }

      return botResponse;
    } catch (error) {
      console.error('Error communicating with Amazon Lex:', error);
      
      // Fallback to a default response
      // In production, you might want to implement a more robust error handling strategy
      return "Sorry, I'm having trouble understanding right now. Please try again in a moment.";
    }
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return;

    const newUserMessage = {
      id: messages.length + 1,
      text: currentMessage,
      isBot: false,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, newUserMessage]);
    setCurrentMessage('');
    
    simulateTyping();

    try {
      const botResponseText = await getBotResponse(currentMessage);
      
      setTimeout(() => {
        const botMessage = {
          id: messages.length + 2,
          text: botResponseText,
          isBot: true,
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      }, 1000 + Math.random() * 2000);
    } catch (error) {
      console.error('Error getting bot response:', error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
        isBot: true,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickReplies = [
    "How to book a scooter?",
    "Where can I view my bookings?",
    "How to register?",
    "Report a problem"
  ];

  const handleQuickReply = (reply) => {
    setCurrentMessage(reply);
    setTimeout(() => handleSendMessage(), 100);
  };

  if (!isOpen) {
    return (
      <div className="chatbot-trigger" onClick={() => setIsOpen(true)}>
        <MessageCircle size={24} />
        <div className="chatbot-notification">
          <span>Need help?</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`chatbot-container ${isMinimized ? 'minimized' : ''}`}>
      <div className="chatbot-header">
        <div className="chatbot-title">
          <Bot size={20} />
          <span>DAL</span>
          <div className="chatbot-status">
            <div className="status-dot"></div>
            <span>Online</span>
          </div>
        </div>
        <div className="chatbot-controls">
          <button 
            className="chatbot-control-btn"
            onClick={() => setMessages([
              {
                id: 1,
                text: "Hi! I'm DAL, your virtual scooter assistant. How can I help you today?",
                isBot: true,
                timestamp: new Date().toLocaleTimeString()
              }
            ])}
            title="Clear chat"
          >
            <RefreshCw size={16} />
          </button>
          <button 
            className="chatbot-control-btn"
            onClick={() => setIsMinimized(!isMinimized)}
            title={isMinimized ? "Maximize" : "Minimize"}
          >
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
          <button 
            className="chatbot-control-btn"
            onClick={() => setIsOpen(false)}
            title="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="chatbot-messages">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.isBot ? 'bot-message' : 'user-message'}`}>
                <div className="message-avatar">
                  {message.isBot ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className="message-content">
                  <div className="message-text">{message.text}</div>
                  <div className="message-timestamp">{message.timestamp}</div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="message bot-message">
                <div className="message-avatar">
                  <Bot size={16} />
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div className="chatbot-quick-replies">
              <div className="quick-replies-label">Quick questions:</div>
              <div className="quick-replies-grid">
                {quickReplies.map((reply, index) => (
                  <button
                    key={index}
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply(reply)}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="chatbot-input">
            <div className="input-container">
              <textarea
                ref={inputRef}
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                rows="1"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={!currentMessage.trim() || isTyping}
                className="send-btn"
              >
                <Send size={18} />
              </button>
            </div>
            <div className="chatbot-footer">
              <span>Powered by AWS Lex • DAL</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FloatingChatbot;