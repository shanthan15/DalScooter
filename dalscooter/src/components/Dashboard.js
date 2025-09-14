import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { USER_TYPES } from "../utils/constants"
import { Link } from "react-router-dom"
import LoadingSpinner from "./LoadingSpinner"

const Dashboard = () => {
  const { user, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const [redirecting, setRedirecting] = useState(true)

  useEffect(() => {
    if (user && isAuthenticated) {
      // Add a small delay for better UX transition
      const timer = setTimeout(() => {
        switch (user.userType) {
          case USER_TYPES.CUSTOMER:
            navigate("/customer-dashboard", { replace: true })
            break
          case USER_TYPES.FRANCHISE:
          case USER_TYPES.ADMIN:
            navigate("/franchise-dashboard", { replace: true })
            break
          default:
            console.warn('Unknown user type:', user.userType)
            navigate("/login", { replace: true })
        }
        setRedirecting(false)
      }, 500) // Small delay for better UX

      return () => clearTimeout(timer)
    } else if (isAuthenticated === false) {
      // User is definitely not authenticated
      navigate("/login", { replace: true })
    }
    // If isAuthenticated is still null/undefined, keep showing loading
  }, [user, isAuthenticated, navigate])

  if (redirecting || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <LoadingSpinner />
          <h2 className="mt-4 text-xl font-semibold text-gray-800">
            Welcome back{user?.name ? `, ${user.name}` : ''}!
          </h2>
          <p className="mt-2 text-gray-600">
            {user?.userType === USER_TYPES.CUSTOMER && "Taking you to your customer dashboard..."}
            {user?.userType === USER_TYPES.FRANCHISE && "Taking you to your franchise dashboard..."}
            {user?.userType === USER_TYPES.ADMIN && "Taking you to your admin dashboard..."}
            {!user?.userType && "Setting up your dashboard..."}
          </p>
          
          {user?.userType && (
            <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              {user.userType === USER_TYPES.CUSTOMER && "Customer Account"}
              {user.userType === USER_TYPES.FRANCHISE && "Franchise Account"}
              {user.userType === USER_TYPES.ADMIN && "Admin Account"}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Fallback - should rarely be reached
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="mb-4 text-red-500">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L3.316 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Dashboard</h3>
        <p className="text-gray-600 mb-4">
          We're having trouble determining your account type. Please try signing in again.
        </p>
        <Link 
          to="/login" 
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Sign In Again
        </Link>
      </div>
    </div>
  )
}

export default Dashboard
