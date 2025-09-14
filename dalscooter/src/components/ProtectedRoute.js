import React from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import LoadingSpinner from "./LoadingSpinner"

const ProtectedRoute = ({ children, requiredUserType = null }) => {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Check user type restrictions if specified
  if (requiredUserType && user) {
    const userType = user.userType
    
    // Handle array of allowed user types
    if (Array.isArray(requiredUserType)) {
      if (!requiredUserType.includes(userType)) {
        // Redirect to appropriate dashboard based on user type
        const redirectPath = getUserTypeDashboard(userType)
        return <Navigate to={redirectPath} replace />
      }
    } 
    // Handle single user type requirement
    else if (userType !== requiredUserType) {
      // Redirect to appropriate dashboard based on user type
      const redirectPath = getUserTypeDashboard(userType)
      return <Navigate to={redirectPath} replace />
    }
  }

  return children
}

// Helper function to get the appropriate dashboard for a user type
const getUserTypeDashboard = (userType) => {
  switch (userType) {
    case "CUSTOMER":
      return "/customer-dashboard"
    case "FRANCHISE":
    case "ADMIN":
      return "/franchise-dashboard"
    default:
      return "/login"
  }
}

export default ProtectedRoute