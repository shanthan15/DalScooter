import React, { useState, useEffect, useRef } from "react"
import { useAuth } from "../contexts/AuthContext"
import { vehicleAPI, bookingAPI, feedbackAPI } from "../services/api"
import "../styles/ViewBookings.css"

// Halifax pickup locations
const PICKUP_LOCATIONS = [
  "Studley Campus",
  "Carleton Campus",
  "Sexton Campus",
  "Dalhousie University Main Gate",
  "Halifax Central Library",
  "Point Pleasant Park",
  "Halifax Waterfront",
  "Citadel Hill",
  "Spring Garden Road",
  "South End Halifax",
]

// Removed mock override for bookingAPI.getBookings to use real API
// Removed mock override for bookingAPI.createBooking to use real API
// Removed mock override for bookingAPI.endBooking to use real API

// Mock start ride functionality (no backend API exists)
// This works with real bookings from the API, but simulates the start ride process on frontend
const mockRideAPI = {
  startRide: async (bookingId, currentBookings) => {
    console.log('Mock: Starting ride for booking:', bookingId);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    // Find the booking from the actual bookings state (from real API)
    const booking = currentBookings.find(b => b.booking_id === bookingId);
    if (booking && booking.status === 'CONFIRMED') {
      const startTime = new Date().toISOString();
      return { 
        booking_id: bookingId, 
        status: 'ACTIVE', 
        start_time: startTime 
      };
    }
    throw new Error('Invalid booking status for starting ride');
  }
};

const ViewBookings = () => {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    scooter_id: "",
    location: "",
  })
  const [loading, setLoading] = useState(true)
  const [vehiclesLoading, setVehiclesLoading] = useState(false)
  const [error, setError] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)
  const [rideStartTimes, setRideStartTimes] = useState({})
  // eslint-disable-next-line no-unused-vars
  const [timerUpdate, setTimerUpdate] = useState(0) // Simple counter to trigger re-renders for timers
  const [feedbackModal, setFeedbackModal] = useState({ isOpen: false, bookingId: null })
  const [feedbackData, setFeedbackData] = useState({
    rating: 0,
    message: "",
    hover: 0
  })
  
  // Use ref to track timers for cleanup without causing re-renders
  const timersRef = useRef({})

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log('Fetching bookings data...')
        
        const bookingsRes = await bookingAPI.getBookings()
        const fetchedBookings = bookingsRes.bookings || []
        setBookings(fetchedBookings)

        // Initialize timers for active rides
        const activeBookings = fetchedBookings.filter((b) => b.status === "ACTIVE")
        const timers = {}
        const startTimes = {}

        activeBookings.forEach((booking) => {
          if (booking.start_time) {
            startTimes[booking.booking_id] = new Date(booking.start_time)
            const timer = setInterval(() => {
              // Force re-render to update timer display
              setTimerUpdate(prev => prev + 1)
            }, 1000)
            timers[booking.booking_id] = timer
            timersRef.current[booking.booking_id] = timer
          }
        })

        setRideStartTimes(startTimes)
        console.log('Bookings loaded successfully:', fetchedBookings.length)
      } catch (err) {
        console.error('Error fetching bookings:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchData()
    } else {
      setLoading(false)
    }

    // Cleanup timers on unmount
    return () => {
      Object.values(timersRef.current).forEach((timer) => clearInterval(timer))
      timersRef.current = {}
    }
  }, [user]) // Removed activeRideTimers from dependencies to prevent infinite loop

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const fetchAvailableVehicles = async () => {
    try {
      setVehiclesLoading(true)
      console.log('Fetching available vehicles...')
      
      const response = await vehicleAPI.getAvailableVehicles()
      const availableVehicles = response.available_vehicles || []
      setVehicles(availableVehicles)
      console.log('Available vehicles loaded:', availableVehicles.length)
    } catch (err) {
      console.error('Error fetching available vehicles:', err)
      setError("Failed to load available vehicles")
      setVehicles([])
    } finally {
      setVehiclesLoading(false)
    }
  }

  const handleOpenModal = () => {
    setIsModalOpen(true)
    setFormData({ scooter_id: "", location: "" })
    fetchAvailableVehicles()
  }

  const handleCreateBooking = async (e) => {
    e.preventDefault()
    try {
      setActionLoading("create")
      setError(null)
      console.log('Creating booking with data:', formData)

      const response = await bookingAPI.createBooking(formData)
      console.log('Create booking response:', response)

      // Refresh bookings list to get the new booking
      const bookingsRes = await bookingAPI.getBookings()
      setBookings(bookingsRes.bookings || [])

      // Close modal and reset form
      setIsModalOpen(false)
      setFormData({ scooter_id: "", location: "" })
      
    } catch (err) {
      console.error('Error creating booking:', err)
      setError(err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const handleStartRide = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      setError(null)

      // Call mock start ride API (no real backend API exists for this)
      // Pass current bookings state to work with real data
      const response = await mockRideAPI.startRide(bookingId, bookings)
      console.log('Start ride response:', response)

      // Update booking status locally based on response
      const startTime = new Date(response.start_time)
      setBookings(prevBookings =>
        prevBookings.map((b) =>
          b.booking_id === bookingId
            ? {
                ...b,
                status: response.status,
                start_time: response.start_time,
              }
            : b
        )
      )

      // Start timer for this ride
      setRideStartTimes((prev) => ({ ...prev, [bookingId]: startTime }))
      const timer = setInterval(() => {
        setTimerUpdate(prev => prev + 1) // Force re-render for timer updates
      }, 1000)
      timersRef.current[bookingId] = timer

    } catch (err) {
      console.error('Error starting ride:', err)
      setError(err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const handleEndRide = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      setError(null)

      // Call end booking API
      const response = await bookingAPI.endBooking(bookingId)
      console.log('End ride response:', response)

      // Clear timer
      if (timersRef.current[bookingId]) {
        clearInterval(timersRef.current[bookingId])
        delete timersRef.current[bookingId]
      }

      // Remove start time
      setRideStartTimes((prev) => {
        const newStartTimes = { ...prev }
        delete newStartTimes[bookingId]
        return newStartTimes
      })

      // Refresh bookings to get updated status from backend
      const bookingsRes = await bookingAPI.getBookings()
      setBookings(bookingsRes.bookings || [])

      // Show feedback modal after successful ride completion
      setFeedbackModal({ isOpen: true, bookingId })
      setFeedbackData({ rating: 0, message: "", hover: 0 })

    } catch (err) {
      console.error('Error ending ride:', err)
      setError(err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const handleFeedbackInputChange = (e) => {
    setFeedbackData({ ...feedbackData, [e.target.name]: e.target.value })
  }

  const handleRatingClick = (rating) => {
    setFeedbackData({ ...feedbackData, rating })
  }

  const handleSubmitFeedback = async (e) => {
    e.preventDefault()
    try {
      setActionLoading("feedback")
      setError(null)

      const feedbackPayload = {
        booking_id: feedbackModal.bookingId,
        rating: feedbackData.rating,
        message: feedbackData.message
      }

      console.log('Submitting feedback:', feedbackPayload)
      
      // Submit feedback using the API
      const response = await feedbackAPI.submitFeedback(feedbackPayload)
      console.log('Feedback submitted successfully:', response)

      // Close feedback modal
      setFeedbackModal({ isOpen: false, bookingId: null })
      setFeedbackData({ rating: 0, message: "", hover: 0 })

      // Refresh bookings list after feedback submission
      const bookingsRes = await bookingAPI.getBookings()
      setBookings(bookingsRes.bookings || [])

    } catch (err) {
      console.error('Error submitting feedback:', err)
      setError(err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const closeFeedbackModal = async () => {
    setFeedbackModal({ isOpen: false, bookingId: null })
    setFeedbackData({ rating: 0, message: "", hover: 0 })
    
    // Refresh bookings list when modal is closed
    try {
      const bookingsRes = await bookingAPI.getBookings()
      setBookings(bookingsRes.bookings || [])
    } catch (err) {
      console.error('Error refreshing bookings:', err)
    }
  }

  const copyBookingId = async (bookingId) => {
    try {
      await navigator.clipboard.writeText(bookingId)
      // You could add a toast notification here if you want
      console.log('Booking ID copied to clipboard:', bookingId)
    } catch (err) {
      console.error('Failed to copy booking ID:', err)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = bookingId
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
    }
  }

  // Helper function to get vehicle details for display in booking cards
  const getVehicleDisplayInfo = (vehicleId) => {
    // Try to find the vehicle in our current vehicles list (if available)
    const vehicle = vehicles.find(v => v.vehicle_id === vehicleId)
    
    if (vehicle) {
      const vehicleTypeMap = {
        'escooter': 'E-Scooter',
        'ebike': 'E-Bike', 
        'gyroscooter': 'Gyro Scooter',
        'bike': 'Bike',
        'scooter': 'Scooter'
      }
      
      return {
        displayId: vehicle.access_code || vehicleId,
        type: vehicleTypeMap[vehicle.vehicle_type?.toLowerCase()] || 'Vehicle'
      }
    }
    
    // Fallback if vehicle not found in current list
    return {
      displayId: vehicleId,
      type: 'Vehicle'
    }
  }

  // Helper function to format vehicle display text
  const formatVehicleOption = (vehicle) => {
    const vehicleTypeEmoji = {
      'escooter': '🛴',
      'ebike': '🚲',
      'gyroscooter': '🏄‍♂️',
      'bike': '🚴',
      'scooter': '🛴'
    }
    
    const emoji = vehicleTypeEmoji[vehicle.vehicle_type?.toLowerCase()] || '🛴'
    const type = vehicle.vehicle_type?.charAt(0).toUpperCase() + vehicle.vehicle_type?.slice(1) || 'Vehicle'
    const rate = vehicle.hourly_rate ? `$${vehicle.hourly_rate}/hr` : ''
    const features = vehicle.features ? ` • ${vehicle.features}` : ''
    const discount = vehicle.discount_code ? ` • DISCOUNT: ${vehicle.discount_code}` : ''
    
    return `${emoji} ${type} ${vehicle.access_code} - ${rate}${features}${discount}`
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "status-badge status-confirmed"
      case "ACTIVE":
        return "status-badge status-active"
      case "COMPLETED":
        return "status-badge status-completed"
      case "CANCELLED":
        return "status-badge status-cancelled"
      default:
        return "status-badge status-pending"
    }
  }

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "N/A"
    
    // Check if dateTime is a boolean (the issue with end_time being true)
    if (typeof dateTime === 'boolean') return "N/A"
    
    try {
      // Parse the ISO string into a Date object
      const utcDate = new Date(dateTime)
      
      // Make sure date is valid
      if (isNaN(utcDate.getTime())) return "N/A"
      
      // Backend is sending UTC time, but we need to display in Halifax time (UTC-3 during DST)
      const halifaxDate = new Date(utcDate.getTime() - (3 * 60 * 60 * 1000))
      
      // Format the adjusted time
      return halifaxDate.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch (err) {
      console.error("Error formatting date:", err, dateTime)
      return "N/A"
    }
  }

  const formatRideDuration = (bookingId) => {
    const startTime = rideStartTimes[bookingId]
    if (!startTime) return "00:00:00"

    // Use timerUpdate to ensure this function re-calculates when timers update
    const now = new Date()
    const duration = Math.floor((now - startTime) / 1000)

    const hours = Math.floor(duration / 3600)
    const minutes = Math.floor((duration % 3600) / 60)
    const seconds = duration % 60

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  }

  if (loading) {
    return (
      <div className="bookings-container">
        <div className="bookings-content">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading your bookings...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bookings-container">
      <div className="bookings-content">
        {error && (
          <div className="error-banner">
            <div className="error-content">
              <svg className="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
              <button className="dismiss-error" onClick={() => setError(null)}>
                ×
              </button>
            </div>
          </div>
        )}

        <div className="bookings-header">
          <div className="header-content">
            <h1>My Bookings</h1>
            <p>Manage your scooter bookings and track your rides</p>
          </div>
          <button className="btn btn-primary create-booking-btn" onClick={handleOpenModal}>
            <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Booking
          </button>
        </div>

        <div className="bookings-stats">
          <div className="stat-card">
            <div className="stat-icon stat-icon-total">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <div className="stat-details">
              <div className="stat-value">{bookings.length}</div>
              <div className="stat-label">Total Bookings</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-active">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="stat-details">
              <div className="stat-value">{bookings.filter((b) => b.status === "ACTIVE").length}</div>
              <div className="stat-label">Active Rides</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-completed">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="stat-details">
              <div className="stat-value">{bookings.filter((b) => b.status === "COMPLETED").length}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <h3>No bookings yet</h3>
            <p>Create your first booking to start riding with DALScooter</p>
            <button className="btn btn-primary" onClick={handleOpenModal}>
              Create Your First Booking
            </button>
          </div>
        ) : (
          <div className="bookings-cards-container">
            <div className="cards-header">
              <h2>Your Bookings</h2>
              <div className="cards-count">
                {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
              </div>
            </div>
            <div className="bookings-cards">
              {bookings.map((booking) => (
                <div key={booking.booking_id} className="booking-card">
                  <div className="card-header">
                    <div className="booking-id-section">
                      <span className="scooter-id-badge">#..{getVehicleDisplayInfo(booking.scooter_id).displayId.slice(-6)}</span>
                      <span className={getStatusBadgeClass(booking.status)}>{booking.status}</span>
                    </div>
                    <div className="card-actions">
                      {booking.status === "CONFIRMED" && (
                        <button className="btn btn-success btn-sm" onClick={() => handleStartRide(booking.booking_id)} disabled={actionLoading === booking.booking_id}>
                          {actionLoading === booking.booking_id ? (
                            <div className="btn-spinner"></div>
                          ) : (
                            <>
                              <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              Start Ride
                            </>
                          )}
                        </button>
                      )}
                      {booking.status === "ACTIVE" && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleEndRide(booking.booking_id)} disabled={actionLoading === booking.booking_id}>
                          {actionLoading === booking.booking_id ? (
                            <div className="btn-spinner"></div>
                          ) : (
                            <>
                              <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10l2 2 4-4" />
                              </svg>
                              End Ride
                            </>
                          )}
                        </button>
                      )}
                      {(booking.status === "COMPLETED" || booking.status === "CANCELLED") && <span className="no-actions">No actions available</span>}
                    </div>
                  </div>

                  <div className="card-content">
                    <div className="booking-id-display">
                      <div className="booking-id-info">
                        <div className="booking-id-label">Booking ID</div>
                        <div className="booking-id-text">...{booking.booking_id.slice(-6)}</div>
                      </div>
                      <button
                        className="copy-btn"
                        onClick={() => copyBookingId(booking.booking_id)}
                        title="Copy Booking ID"
                      >
                        <svg className="copy-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>

                    {/* <div className="scooter-section">
                      <div className="scooter-icon">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div className="scooter-details">
                        <div className="scooter-id">{getVehicleDisplayInfo(booking.scooter_id).displayId}</div>
                        <div className="scooter-model">{getVehicleDisplayInfo(booking.scooter_id).type}</div>
                      </div>
                    </div> */}

                    <div className="booking-details">
                      {booking.status === "ACTIVE" && (
                        <div className="detail-item timer-item">
                          <svg className="detail-icon timer-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div className="detail-content">
                            <div className="detail-label">Ride Duration</div>
                            <div className="detail-value timer-value">{formatRideDuration(booking.booking_id)}</div>
                          </div>
                        </div>
                      )}

                      {(booking.status === "COMPLETED" || booking.status === "CANCELLED") && (
                        <div className="detail-row">
                          <div className="detail-item">
                            <svg className="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="detail-content">
                              <div className="detail-label">Start Time</div>
                              <div className="detail-value">{formatDateTime(booking.start_time)}</div>
                            </div>
                          </div>
                          <div className="detail-item">
                            <svg className="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="detail-content">
                              <div className="detail-label">End Time</div>
                              <div className="detail-value">{formatDateTime(booking.end_time)}</div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="detail-item location-item">
                        <svg className="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <div className="detail-content">
                          <div className="detail-label">Pickup Location</div>
                          <div className="detail-value">{booking.location}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title-section">
                <div className="modal-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h2>Create New Booking</h2>
                  <p>Book a scooter for your next ride</p>
                </div>
              </div>
              <button className="close-button" onClick={() => setIsModalOpen(false)}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form className="modal-form" onSubmit={handleCreateBooking}>
              <div className="form-group">
                <label htmlFor="scooter_id">
                  <svg className="form-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Choose Vehicle
                </label>
                {vehiclesLoading ? (
                  <div className="form-loading">
                    <div className="loading-spinner"></div>
                    <span>Loading available vehicles...</span>
                  </div>
                ) : (
                  <select id="scooter_id" name="scooter_id" value={formData.scooter_id} onChange={handleInputChange} className="form-select" required>
                    <option value="">Select an available vehicle</option>
                    {vehicles.map(v => (
                      <option key={v.vehicle_id} value={v.vehicle_id}>
                        {formatVehicleOption(v)}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="location">
                  <svg className="form-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Pickup Location
                </label>
                <select id="location" name="location" value={formData.location} onChange={handleInputChange} className="form-select" required>
                  <option value="">Select pickup location</option>
                  {PICKUP_LOCATIONS.map((location) => (
                    <option key={location} value={location}>
                      📍 {location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-submit" disabled={actionLoading === "create"}>
                  {actionLoading === "create" ? (
                    <>
                      <div className="btn-spinner"></div>
                      Creating Booking...
                    </>
                  ) : (
                    <>
                      <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Create Booking
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackModal.isOpen && (
        <div className="feedback-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeFeedbackModal()}>
          <div className="feedback-modal">
            <div className="feedback-header">
              <div className="feedback-emoji">🎉</div>
              <h3>How was your ride?</h3>
              <p>Your feedback helps us improve</p>
              <button className="feedback-close" onClick={closeFeedbackModal}>×</button>
            </div>

            <form onSubmit={handleSubmitFeedback}>
              <div className="feedback-rating">
                <div className="stars-container">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star ${(feedbackData.hover >= star || (feedbackData.hover === 0 && feedbackData.rating >= star)) ? 'filled' : ''}`}
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setFeedbackData({...feedbackData, hover: star})}
                      onMouseLeave={() => setFeedbackData({...feedbackData, hover: 0})}
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    </button>
                  ))}
                </div>
                <div className="rating-label">
                  {feedbackData.rating === 0 && "Tap to rate"}
                  {feedbackData.rating === 1 && "😞 Poor"}
                  {feedbackData.rating === 2 && "😐 Fair"}
                  {feedbackData.rating === 3 && "🙂 Good"}
                  {feedbackData.rating === 4 && "😊 Very Good"}
                  {feedbackData.rating === 5 && "🤩 Excellent"}
                </div>
              </div>

              <div className="feedback-comment">
                <textarea
                  name="message"
                  value={feedbackData.message}
                  onChange={handleFeedbackInputChange}
                  placeholder="Tell us more about your experience... (optional)"
                  rows="3"
                />
              </div>

              <div className="feedback-actions">
                <button 
                  type="button" 
                  className="skip-btn" 
                  onClick={closeFeedbackModal}
                >
                  Skip
                </button>
                <button 
                  type="submit" 
                  className="submit-btn" 
                  disabled={feedbackData.rating === 0 || actionLoading === "feedback"}
                >
                  {actionLoading === "feedback" ? (
                    <span className="loading">Submitting...</span>
                  ) : (
                    "Submit"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ViewBookings
