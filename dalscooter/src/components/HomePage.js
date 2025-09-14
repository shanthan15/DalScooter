import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { Zap, Star, Shield, ArrowRight, Users, Clock, User, X, Battery, MapPin as LocationIcon } from "lucide-react"
import "../styles/HomePage.css"

const HomePage = () => {
  const { isAuthenticated } = useAuth()
  const [availableScooters, setAvailableScooters] = useState([])
  const [allFeedback, setAllFeedback] = useState([])
  const [selectedScooter, setSelectedScooter] = useState(null)
  const [scooterFeedback, setScooterFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalScooters: 0,
    activeUsers: 0,
    ridesTaken: 0,
    averageRating: 0,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        // Fetch scooters
        // const scootersResponse = await api.get('/vehicles');
        // const scooters = scootersResponse.data || [
        const scooters = [
          { id: 1, model: "Lightning Pro", location: "Halifax Downtown", battery: 85, available: true, type: "Standard", pricePerMin: 0.35 },
          { id: 2, model: "Thunder Max", location: "Dalhousie Campus", battery: 92, available: true, type: "Premium", pricePerMin: 0.45 },
          { id: 3, model: "Spark Lite", location: "Waterfront", battery: 67, available: true, type: "Standard", pricePerMin: 0.35 },
          { id: 4, model: "Volt Pro", location: "Spring Garden Road", battery: 78, available: false, type: "Premium", pricePerMin: 0.45 },
          { id: 5, model: "Electric Wave", location: "Halifax Downtown", battery: 89, available: true, type: "Standard", pricePerMin: 0.35 },
          { id: 6, model: "Power Ride", location: "Dalhousie Campus", battery: 45, available: true, type: "Standard", pricePerMin: 0.35 },
        ]
        setAvailableScooters(scooters)

        // Fetch feedback
        // const feedbackResponse = await api.get('/feedback');
        // const feedback = feedbackResponse.data || [
        const feedback = [
          {
            id: 1,
            user: "Sarah M.",
            rating: 5,
            comment: "Amazing service! The scooters are well-maintained and the app is super easy to use.",
            date: "2024-12-15",
            location: "Halifax Downtown",
            scooterId: 1,
          },
          {
            id: 2,
            user: "Mike T.",
            rating: 4,
            comment: "Good experience overall. The booking process was smooth and the scooter was charged properly.",
            date: "2024-12-14",
            location: "Dalhousie Campus",
            scooterId: 2,
          },
          {
            id: 3,
            user: "Emma L.",
            rating: 5,
            comment: "Perfect for my daily commute! Clean scooters, fair pricing, and great customer support.",
            date: "2024-12-13",
            location: "Waterfront",
            scooterId: 3,
          },
          {
            id: 4,
            user: "Alex R.",
            rating: 3,
            comment: "Average experience. The scooter worked fine but took a while to unlock.",
            date: "2024-12-12",
            location: "Spring Garden Road",
            scooterId: 4,
          },
          {
            id: 5,
            user: "Jordan K.",
            rating: 5,
            comment: "Love using DALScooter! Its eco-friendly, convenient, and cost-effective.",
            date: "2024-12-11",
            location: "Halifax Downtown",
            scooterId: 1,
          },
          {
            id: 6,
            user: "Taylor P.",
            rating: 4,
            comment: "Great alternative to driving in the city. The scooters are fast enough and handle well.",
            date: "2024-12-10",
            location: "Dalhousie Campus",
            scooterId: 2,
          },
        ]
        setAllFeedback(feedback)

        // Calculate stats
        setStats({
          totalScooters: scooters.length,
          activeUsers: 1250,
          ridesTaken: 5670,
          averageRating: feedback.reduce((acc, f) => acc + f.rating, 0) / feedback.length || 0,
        })
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleScooterClick = (scooter) => {
    const feedback = allFeedback.filter((f) => f.scooterId === scooter.id)
    setScooterFeedback(feedback)
    setSelectedScooter(scooter)
  }

  const closeScooterModal = () => {
    setSelectedScooter(null)
    setScooterFeedback([])
  }

  const features = [
    {
      icon: <Zap className="home-feature-icon" />,
      title: "Electric & Eco-Friendly",
      description: "Zero emissions, maximum fun. Our electric scooters are environmentally conscious.",
    },
    {
      icon: <Shield className="home-feature-icon" />,
      title: "Safe & Secure",
      description: "Regular maintenance and safety checks ensure your ride is always secure.",
    },
    {
      icon: <Users className="home-feature-icon" />,
      title: "Community Driven",
      description: "Join thousands of satisfied riders exploring Halifax sustainably.",
    },
  ]

  if (loading) {
    return (
      <div className="home-container">
        <div className="home-loading">
          <div className="loading-spinner"></div>
          <p>Loading DALScooter...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-hero-content">
          <div className="home-hero-text">
            <h1 className="home-hero-title">
              Ride the Future with <span className="home-brand-text">DALScooter</span>
            </h1>
            <p className="home-hero-description">
              Discover Halifax in a whole new way. Our eco-friendly electric scooters provide convenient, fun, and sustainable transportation across the city.
            </p>
            <div className="home-hero-actions">
              {isAuthenticated ? (
                <Link to="/dashboard" className="home-btn home-btn-primary">
                  Go to Dashboard <ArrowRight size={20} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="home-btn home-btn-primary">
                    Get Started <ArrowRight size={20} />
                  </Link>
                  <Link to="/login" className="home-btn home-btn-secondary">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="home-hero-stats">
            <div className="home-stat-card">
              <div className="home-stat-number">{stats.totalScooters}+</div>
              <div className="home-stat-label">Available Scooters</div>
            </div>
            <div className="home-stat-card">
              <div className="home-stat-number">{stats.activeUsers}+</div>
              <div className="home-stat-label">Happy Riders</div>
            </div>
            <div className="home-stat-card">
              <div className="home-stat-number">{stats.ridesTaken}+</div>
              <div className="home-stat-label">Rides Completed</div>
            </div>
            <div className="home-stat-card">
              <div className="home-stat-number">{stats.averageRating.toFixed(1)}</div>
              <div className="home-stat-label">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="home-features">
        <div className="home-section-header">
          <h2 className="home-section-title">Why Choose DALScooter?</h2>
          <p className="home-section-subtitle">Experience the perfect blend of technology, sustainability, and convenience</p>
        </div>
        <div className="home-features-grid">
          {features.map((feature, index) => (
            <div key={index} className="home-feature-card">
              {feature.icon}
              <h3 className="home-feature-title">{feature.title}</h3>
              <p className="home-feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Available Scooters Section */}
      <section className="home-scooters">
        <div className="home-section-header">
          <h2 className="home-section-title">Available Scooters</h2>
          <p className="home-section-subtitle">Click on any scooter to see details and customer feedback</p>
        </div>
        <div className="home-scooters-grid">
          {availableScooters.map((scooter) => (
            <div key={scooter.id} className={`home-scooter-card ${scooter.available ? "available" : "unavailable"}`} onClick={() => handleScooterClick(scooter)}>
              <div className="home-scooter-header">
                <h3 className="home-scooter-model">{scooter.model}</h3>
                <span className={`home-scooter-status ${scooter.available ? "available" : "unavailable"}`}>{scooter.available ? "Available" : "In Use"}</span>
              </div>

              <div className="home-scooter-type">{scooter.type}</div>

              <div className="home-scooter-details">
                <div className="home-scooter-detail">
                  <LocationIcon size={16} />
                  <span>{scooter.location}</span>
                </div>
                <div className="home-scooter-detail">
                  <Battery size={16} />
                  <span>{scooter.battery}% Battery</span>
                  <div className={`home-battery-bar ${scooter.battery < 30 ? "low" : scooter.battery < 70 ? "medium" : "high"}`}>
                    <div className="home-battery-fill" style={{ width: `${scooter.battery}%` }}></div>
                  </div>
                </div>
                <div className="home-scooter-price">${scooter.pricePerMin}/min</div>
              </div>

              <div className="home-scooter-footer">
                <p className="home-scooter-action">Click to view details & reviews</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Feedback Section */}
      <section className="home-feedback">
        <div className="home-section-header">
          <h2 className="home-section-title">What Our Riders Say</h2>
          <p className="home-section-subtitle">Real feedback from our community of satisfied riders</p>
        </div>
        <div className="home-feedback-grid">
          {allFeedback.slice(0, 6).map((feedback) => (
            <div key={feedback.id} className="home-feedback-card">
              <div className="home-feedback-header">
                <div className="home-feedback-rating">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className={i < feedback.rating ? "star-filled" : "star-empty"} />
                  ))}
                </div>
                <div className="home-feedback-date">{new Date(feedback.date).toLocaleDateString()}</div>
              </div>
              <p className="home-feedback-comment">"{feedback.comment}"</p>
              <div className="home-feedback-author">
                <User size={16} />
                <span>
                  {feedback.user} • {feedback.location}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="home-cta">
          <div className="home-cta-content">
            <h2 className="home-cta-title">Ready to Start Riding?</h2>
            <p className="home-cta-description">Join thousands of riders who have already discovered the joy of electric scooter travel</p>
            <div className="home-cta-actions">
              <Link to="/register" className="home-btn home-btn-primary home-btn-large">
                Sign Up Now <ArrowRight size={24} />
              </Link>
              <Link to="/login" className="home-btn home-btn-secondary home-btn-large">
                Already have an account? Sign In
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Scooter Detail Modal */}
      {selectedScooter && (
        <div className="home-modal-overlay" onClick={closeScooterModal}>
          <div className="home-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="home-modal-header">
              <h2>{selectedScooter.model}</h2>
              <button className="home-modal-close" onClick={closeScooterModal}>
                <X size={24} />
              </button>
            </div>

            <div className="home-modal-body">
              {/* Scooter Details */}
              <div className="home-scooter-info">
                <div className="home-modal-detail">
                  <LocationIcon size={20} />
                  <span>{selectedScooter.location}</span>
                </div>
                <div className="home-modal-detail">
                  <Battery size={20} />
                  <span>{selectedScooter.battery}% Battery</span>
                </div>
                <div className="home-modal-detail">
                  <Clock size={20} />
                  <span>${selectedScooter.pricePerMin}/minute</span>
                </div>
                <div className="home-modal-detail">
                  <span className={`home-modal-status ${selectedScooter.available ? "available" : "unavailable"}`}>
                    {selectedScooter.available ? "Available Now" : "Currently In Use"}
                  </span>
                </div>
              </div>

              {/* Feedback Section */}
              <div className="home-modal-feedback">
                <h3>Customer Reviews ({scooterFeedback.length})</h3>
                {scooterFeedback.length > 0 ? (
                  <div className="home-modal-feedback-list">
                    {scooterFeedback.map((feedback) => (
                      <div key={feedback.id} className="home-modal-feedback-item">
                        <div className="home-modal-feedback-header">
                          <div className="home-modal-rating">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={14} className={i < feedback.rating ? "star-filled" : "star-empty"} />
                            ))}
                          </div>
                          <span className="home-modal-feedback-user">
                            {feedback.user} • {feedback.date}
                          </span>
                        </div>
                        <p className="home-modal-feedback-comment">{feedback.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="home-no-feedback">No reviews yet for this scooter.</p>
                )}
              </div>

              {/* Actions */}
              <div className="home-modal-actions">
                {selectedScooter.available ? (
                  isAuthenticated ? (
                    <Link to="/dashboard" className="home-btn home-btn-primary">
                      Book This Scooter
                    </Link>
                  ) : (
                    <Link to="/register" className="home-btn home-btn-primary">
                      Sign Up to Book
                    </Link>
                  )
                ) : (
                  <span className="home-unavailable-text">This scooter is currently in use</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomePage
