// dalscooter/src/franchise/ViewFeedbacks.js

import React, { useState, useEffect } from "react";
import { MessageSquare, Star, Filter, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { feedbackAPI } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Alert from "../components/Alert";
import "../styles/ViewFeedbacks.css";

// Component to display, filter, sort, and search customer feedbacks
const ViewFeedbacks = () => {
  // State variables for feedback list, UI states, and filters
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all"); // Filter: all, positive, negative, neutral
  const [sortBy, setSortBy] = useState("newest"); // Sort by: newest, oldest, rating_high, rating_low
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({
    totalCount: 0,
    averageRating: 0,
    ratingDistribution: {}
  });

  // Apply filtering and sorting to feedbacks
  const getFilteredAndSortedFeedbacks = () => {
    let filtered = feedbacks.filter(feedback => {
      // Filter by sentiment
      const sentimentMatch = filter === "all" || 
        (filter === "positive" && feedback.sentiment === "POSITIVE") ||
        (filter === "negative" && feedback.sentiment === "NEGATIVE") ||
        (filter === "neutral" && feedback.sentiment === "NEUTRAL");
      
      // Filter by search keyword
      const searchMatch = !searchTerm || 
        feedback.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feedback.feedback_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feedback.booking_id.toLowerCase().includes(searchTerm.toLowerCase());
      
      return sentimentMatch && searchMatch;
    });

    // Apply sorting based on selected option
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.created_at) - new Date(b.created_at);
        case "rating_high":
          return b.rating - a.rating;
        case "rating_low":
          return a.rating - b.rating;
        case "newest":
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

    return filtered;
  };

  // Memoized result of filtered and sorted feedbacks
  const filteredFeedbacks = getFilteredAndSortedFeedbacks();

  // Fetch feedbacks from backend on component mount
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await feedbackAPI.getAllFeedbacks();
        console.log('Feedback API Response:', response);
        
        // Update feedback list and statistics
        setFeedbacks(response.feedbacks || []);
        setStats({
          totalCount: response.total_count || 0,
          averageRating: response.average_rating || 0,
          ratingDistribution: response.rating_distribution || {}
        });
        
      } catch (err) {
        console.error('Error fetching feedbacks:', err);
        setError(err.message || 'Failed to load feedbacks');
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, []);

  // Render star icons based on rating (supports half stars)
  const getRatingStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return (
      <div className="flex items-center">
        {/* Render full stars */}
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        ))}
        {/* Render half star if applicable */}
        {hasHalfStar && (
          <div className="relative">
            <Star className="w-4 h-4 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        )}
        {/* Render empty stars */}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />
        ))}
        <span className="ml-1 text-sm text-gray-600">({rating.toFixed(1)})</span>
      </div>
    );
  };

  // Get the sentiment badge UI based on sentiment value
  const getSentimentDisplay = (sentiment) => {
    const sentimentConfig = {
      POSITIVE: { 
        icon: TrendingUp, 
        className: "sentiment-badge sentiment-positive", 
        label: "Positive"
      },
      NEGATIVE: { 
        icon: TrendingDown, 
        className: "sentiment-badge sentiment-negative", 
        label: "Negative"
      },
      NEUTRAL: { 
        icon: Minus, 
        className: "sentiment-badge sentiment-neutral", 
        label: "Neutral"
      }
    };

    const config = sentimentConfig[sentiment] || sentimentConfig.NEUTRAL;
    const IconComponent = config.icon;

    return (
      <span className={config.className}>
        <IconComponent className="w-4 h-4 mr-1" />
        {config.label}
      </span>
    );
  };

  // Format feedback date to readable format
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Show loading spinner while data is being fetched
  if (loading) {
    return (
      <div className="view-feedbacks-container">
        <div className="feedback-content">
          <div className="feedback-loading">
            <LoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  // Show error alert if something goes wrong
  if (error) {
    return (
      <div className="view-feedbacks-container">
        <div className="feedback-content">
          <div className="feedback-error">
            <Alert 
              type="error" 
              title="Error loading feedbacks"
              message={error}
            />
          </div>
        </div>
      </div>
    );
  }

  // Main render of feedback dashboard
  return (
    <div className="view-feedbacks-container">
      <div className="feedback-content">
        {/* Header */}
        <div className="feedback-header">
          <div>
            <h1>Customer Feedbacks</h1>
            <p>Review and analyze customer feedback and ratings</p>
          </div>
        </div>

        {/* Statistic Cards */}
        <div className="feedback-stats-grid">
          <div className="feedback-stat-card">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Total Feedbacks</h3>
                <div className="value">{stats.totalCount}</div>
              </div>
              <div className="stat-icon">
                <MessageSquare className="w-8 h-8 text-blue-500" />
              </div>
            </div>
          </div>
          
          <div className="feedback-stat-card">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Average Rating</h3>
                <div className="value">{stats.averageRating.toFixed(1)}/5</div>
              </div>
              <div className="stat-icon">
                <Star className="w-8 h-8 text-yellow-500" />
              </div>
            </div>
          </div>
          
          <div className="feedback-stat-card">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Positive Reviews</h3>
                <div className="value">
                  {feedbacks.filter(f => f.sentiment === 'POSITIVE').length}
                </div>
              </div>
              <div className="stat-icon">
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </div>
          </div>
          
          <div className="feedback-stat-card">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Negative Reviews</h3>
                <div className="value">
                  {feedbacks.filter(f => f.sentiment === 'NEGATIVE').length}
                </div>
              </div>
              <div className="stat-icon">
                <TrendingDown className="w-8 h-8 text-red-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search Input */}
        <div className="feedback-filters">
          <div className="filter-controls">
            <div className="filter-group">
              <div className="filter-item">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Sentiments</option>
                  <option value="positive">Positive Only</option>
                  <option value="neutral">Neutral Only</option>
                  <option value="negative">Negative Only</option>
                </select>
              </div>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="rating_high">Highest Rating</option>
                <option value="rating_low">Lowest Rating</option>
              </select>
            </div>
            
            <input
              type="text"
              placeholder="Search feedbacks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="filter-input"
            />
          </div>
          
          <div className="filter-count">
            Showing {filteredFeedbacks.length} of {feedbacks.length} feedbacks
          </div>
        </div>

        {/* Feedback Cards */}
        {filteredFeedbacks.length > 0 ? (
          <div className="feedback-list">
            {filteredFeedbacks.map((feedback) => (
              <div key={feedback.feedback_id} className="feedback-card">
                <div className="feedback-card-header">
                  <div className="feedback-rating-sentiment">
                    <div className="rating-stars">
                      {getRatingStars(feedback.rating)}
                    </div>
                    {getSentimentDisplay(feedback.sentiment)}
                  </div>
                  <div className="feedback-date">
                    {formatDate(feedback.created_at)}
                  </div>
                </div>
                
                <p className="feedback-message">{feedback.message}</p>
                
                {/* Metadata summary for identification */}
                <div className="feedback-metadata">
                  <div className="metadata-item">
                    <span className="metadata-label">Feedback ID:</span>
                    <span className="metadata-value">
                      {feedback.feedback_id.split('-')[1]}...
                    </span>
                  </div>
                  <div className="metadata-item">
                    <span className="metadata-label">Booking:</span>
                    <span className="metadata-value">
                      {feedback.booking_id.split('-')[1]}...
                    </span>
                  </div>
                  <div className="metadata-item">
                    <span className="metadata-label">User:</span>
                    <span className="metadata-value">
                      {feedback.user_id.split('-')[0]}...
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Message shown if no feedback matches filters/search
          <div className="feedback-empty">
            <MessageSquare className="empty-icon h-16 w-16" />
            <h3 className="empty-title">
              {feedbacks.length === 0 ? 'No feedbacks yet' : 'No feedbacks match your filters'}
            </h3>
            <p className="empty-description">
              {feedbacks.length === 0 
                ? 'Customer feedbacks will appear here once they start submitting reviews.'
                : 'Try adjusting your filters or search terms to find the feedbacks you\'re looking for.'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewFeedbacks;
