// Importing core libraries and context
import React from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { AuthProvider } from "./contexts/AuthContext"

// Common layout components
import Navbar from "./components/Navbar"
import ProtectedRoute from "./components/ProtectedRoute"
import SupportCenter from "./components/SupportCenter"
import Dashboard from "./components/Dashboard" // This will be our smart dashboard router
import HomePage from "./components/HomePage"
import FloatingChatbot from "./components/FloatingChatbot"

// Pages for login and registration
import Login from "./auth/Login"
import Registration from "./auth/Register"

// Pages for franchise users
import FranchiseDashboard from "./franchise/FranchiseDashboard"
import ManageScooters from "./franchise/ManageScooters"
import ViewFeedbacks from "./franchise/ViewFeedbacks"

// Pages for regular customers
import CustomerDashboard from "./customer/CustomerDashboard" // You'll need to create this
import ViewBookings from "./customer/ViewBookings"

// Importing global CSS styles
import "./styles/App.css"

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 

function App() {
  return (
    <Router>
      {/* This provides authentication info (e.g. is the user logged in?) to all pages */}
      <AuthProvider>
        <AppContent />
        <ToastContainer 
          position="top-right" 
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </AuthProvider>
    </Router>
  )
}

const AppContent = () => {
  return (
    <div className="min-h-screen">
      {/* Always show navbar - content is conditionally rendered inside */}
      <Navbar />

      {/* Single Routes component to handle all routing */}
      <Routes>
        {/* ===== Public Pages (no login required) ===== */}
        <Route path="/" element={<HomePage />} />
        
        {/* ===== Auth Pages (no container wrapper) ===== */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Registration />} />

        {/* ===== Smart Dashboard Route (redirects based on user type) ===== */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div className="container mx-auto p-4">
                <Dashboard />
              </div>
            </ProtectedRoute>
          }
        />

        {/* ===== Customer Pages (login required) ===== */}
        <Route
          path="/customer-dashboard"
          element={
            <ProtectedRoute requiredUserType="CUSTOMER">
              <div className="container mx-auto p-4">
                <CustomerDashboard />
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-bookings"
          element={
            <ProtectedRoute requiredUserType="CUSTOMER">
              <div className="container mx-auto p-4">
                <ViewBookings />
              </div>
            </ProtectedRoute>
          }
        />

        {/* ===== Franchise/Admin Pages (login required) ===== */}
        <Route
          path="/franchise-dashboard"
          element={
            <ProtectedRoute requiredUserType={["FRANCHISE", "ADMIN"]}>
              <div className="container mx-auto p-4">
                <FranchiseDashboard />
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-scooters"
          element={
            <ProtectedRoute requiredUserType={["FRANCHISE", "ADMIN"]}>
              <div className="container mx-auto p-4">
                <ManageScooters />
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-feedbacks"
          element={
            <ProtectedRoute requiredUserType={["FRANCHISE", "ADMIN"]}>
              <div className="container mx-auto p-4">
                <ViewFeedbacks />
              </div>
            </ProtectedRoute>
          }
        />

        {/* ===== Common Page (for both customer and franchise) ===== */}
        <Route
          path="/support-center"
          element={
            <ProtectedRoute>
              <div className="container mx-auto p-4">
                <SupportCenter />
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
      
      {/* Floating chatbot */}
      <FloatingChatbot />
    </div>
  )
}

export default App