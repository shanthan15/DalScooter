import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Calendar, MessageSquare, Bike, MapPin, Battery, Plus, Eye, Clock } from "lucide-react"
import "../styles/CustomerDashboard.css"

const CustomerDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    userName: "John Doe",
    activeBookings: [],
    availableBikes: [],
    isLoading: true
  })

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const mockData = {
          userName: "John Doe",
          activeBookings: [
            {
              id: "BK001",
              bikeType: "eBike",
              model: "EcoRide X1",
              startTime: "2024-01-15T14:30:00",
              endTime: "2024-01-15T16:30:00",
              location: "Spring Garden Road",
              accessCode: "ECO123"
            }
          ],
          availableBikes: [
            {
              id: 1,
              type: "eBike",
              model: "EcoRide X1",
              location: "Spring Garden Road",
              battery: 92,
              hourlyRate: 8.50,
              available: true
            },
            {
              id: 2,
              type: "Gyroscooter",
              model: "ZipScoot Pro",
              location: "Halifax Common",
              battery: 85,
              hourlyRate: 10.00,
              available: true
            },
            {
              id: 3,
              type: "Segway",
              model: "CityGlide 200",
              location: "Dalhousie Campus",
              battery: 78,
              hourlyRate: 12.00,
              available: true
            }
          ]
        }
        
        setDashboardData({ ...mockData, isLoading: false })
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        setDashboardData(prev => ({ ...prev, isLoading: false }))
      }
    }

    fetchDashboardData()
  }, [])

  const getBikeTypeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'ebike':
        return 'badge-green'
      case 'gyroscooter':
        return 'badge-blue'
      case 'segway':
        return 'badge-purple'
      default:
        return 'badge-gray'
    }
  }

  const getBatteryStatus = (battery) => {
    if (battery >= 80) return { color: 'battery-high', status: 'Excellent' }
    if (battery >= 50) return { color: 'battery-medium', status: 'Good' }
    return { color: 'battery-low', status: 'Low' }
  }

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString)
    return date.toLocaleString('en-CA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // if (dashboardData.isLoading) {
  //   return (
  //     <div className="loading-container">
  //       <div className="loading-spinner"></div>
  //       <p>Loading your dashboard...</p>
  //     </div>
  //   )
  // }

  return (
    <div className="customer-dashboard">
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Welcome back, {dashboardData.userName}!</h1>
          <p>Ready for your next ride? Let's get you moving.</p>
        </div>
        <div className="welcome-stats">
          <div className="stat-item">
            <span className="stat-number">{dashboardData.activeBookings.length}</span>
            <span className="stat-label">Active Rides</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{dashboardData.availableBikes.length}</span>
            <span className="stat-label">Available Bikes</span>
          </div>
        </div>
      </div>

      {/* Active Booking Alert */}
      {dashboardData.activeBookings.length > 0 && (
        <div className="active-booking-alert">
          <h3>🚴 Your Active Ride</h3>
          {dashboardData.activeBookings.map((booking) => (
            <div key={booking.id} className="active-booking-card">
              <div className="booking-header">
                <div className="bike-info">
                  <span className={`bike-badge ${getBikeTypeColor(booking.bikeType)}`}>
                    {booking.bikeType}
                  </span>
                  <h4>{booking.model}</h4>
                </div>
                <div className="access-code">
                  <span>Access Code</span>
                  <strong>{booking.accessCode}</strong>
                </div>
              </div>
              <div className="booking-details">
                <div className="detail-item">
                  <MapPin size={16} />
                  <span>{booking.location}</span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span>{formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Available Bikes Section */}
        <div className="dashboard-card bikes-section">
          <div className="card-header">
            <h2>
              <Bike size={20} />
              Available Bikes
            </h2>
            <Link to="/book-bike" className="header-link">
              <Plus size={16} />
              Book Now
            </Link>
          </div>
          <div className="bikes-grid">
            {dashboardData.availableBikes.map((bike) => {
              const batteryStatus = getBatteryStatus(bike.battery)
              return (
                <div key={bike.id} className="bike-card">
                  <div className="bike-card-header">
                    <span className={`bike-badge ${getBikeTypeColor(bike.type)}`}>
                      {bike.type}
                    </span>
                    <div className={`battery-indicator ${batteryStatus.color}`}>
                      <Battery size={14} />
                      <span>{bike.battery}%</span>
                    </div>
                  </div>
                  <h4 className="bike-model">{bike.model}</h4>
                  <div className="bike-location">
                    <MapPin size={14} />
                    <span>{bike.location}</span>
                  </div>
                  <div className="bike-price">${bike.hourlyRate}/hour</div>
                  <button className="book-btn">Book This Bike</button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick Actions Section */}
        <div className="dashboard-card actions-section">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="actions-grid">
            <Link to="/view-bookings" className="action-card">
              <div className="action-icon calendar-icon">
                <Calendar size={24} />
              </div>
              <div className="action-content">
                <h4>My Bookings</h4>
                <p>View and manage your rides</p>
              </div>
            </Link>

            <Link to="/submit-feedback" className="action-card">
              <div className="action-icon feedback-icon">
                <MessageSquare size={24} />
              </div>
              <div className="action-content">
                <h4>Give Feedback</h4>
                <p>Share your experience</p>
              </div>
            </Link>

            <Link to="/support-center" className="action-card">
              <div className="action-icon support-icon">
                <Eye size={24} />
              </div>
              <div className="action-content">
                <h4>Get Support</h4>
                <p>Need help? We're here</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerDashboard