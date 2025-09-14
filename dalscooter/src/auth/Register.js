import React, { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { USER_TYPES, SECURITY_QUESTIONS } from "../utils/constants"
import { Mail, Lock, User, Shield, ArrowRight, CheckCircle, UserCheck, Bike, MessageSquare } from "lucide-react"
import { Link } from 'react-router-dom';

import "../styles/auth.css"

const Registration = () => {
  const { handleRegister } = useAuth()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    userType: USER_TYPES.CUSTOMER,
    securityQuestion: SECURITY_QUESTIONS[0],
    securityAnswer: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!formData.email || !formData.password || !formData.fullName || !formData.securityAnswer) {
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      return
    }

    // Password validation
    if (formData.password.length < 8) {
      return
    }

    setIsSubmitting(true)

    try {
      await handleRegister(formData)
      setRegistrationSuccess(true)
    } catch (err) {
      // Error is handled by AuthContext
    } finally {
      setIsSubmitting(false)
    }
  }

  if (registrationSuccess) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-success-container">
            <div className="auth-success-icon">
              <CheckCircle size={40} />
            </div>
            <h2 className="auth-title">Welcome to DALScooter!</h2>
            <p className="auth-subtitle">Your account has been created successfully. You can now sign in and start exploring our services.</p>
            <Link
              to="/login"
              className="auth-button auth-button-primary"
              style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
            >
              <User size={20} />
              Sign In to Your Account
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card registration">
        <div className="registration-left">
          <div className="registration-left-content">
            <h2>Welcome to DALScooter</h2>
            <p>Join our smart mobility platform and experience a new way of urban transportation.</p>

            <ul className="registration-features">
              <li>
                <Bike size={20} />
                Book and ride scooters instantly
              </li>
              <li>
                <Shield size={20} />
                Secure and reliable service
              </li>
              <li>
                <User size={20} />
                Personalized user experience
              </li>
              <li>
                <MessageSquare size={20} />
                24/7 customer support
              </li>
            </ul>
          </div>
        </div>

        <div className="registration-right">
          {/* Error alert */}
          {/* {error && (
            <div className="auth-alert auth-alert-error">
              <span>⚠️</span>
              {error}
            </div>
          )} */}

          {/* Registration form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-form-group">
              <label htmlFor="email" className="auth-label">
                <Mail size={16} style={{ display: "inline", marginRight: "0.5rem" }} />
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="auth-input"
                placeholder="Enter your email address"
                autoComplete="email"
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="password" className="auth-label">
                <Lock size={16} style={{ display: "inline", marginRight: "0.5rem" }} />
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="8"
                className="auth-input"
                placeholder="Create a strong password"
                autoComplete="new-password"
              />
              <p style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "0.5rem" }}>🔒 Password must be at least 8 characters long</p>
            </div>

            <div className="auth-form-group">
              <label htmlFor="fullName" className="auth-label">
                <User size={16} style={{ display: "inline", marginRight: "0.5rem" }} />
                Full Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="auth-input"
                placeholder="Enter your full name"
                autoComplete="name"
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="userType" className="auth-label">
                <UserCheck size={16} style={{ display: "inline", marginRight: "0.5rem" }} />
                Account Type
              </label>
              <select id="userType" name="userType" value={formData.userType} onChange={handleChange} className="auth-select">
                <option value={USER_TYPES.CUSTOMER}>Customer - Book and ride scooters</option>
                <option value={USER_TYPES.FRANCHISE}>Franchise Operator - Manage scooter fleet</option>
              </select>
              {formData.userType && (
                <div className={`auth-user-type-badge ${formData.userType.toLowerCase()}`}>
                  {formData.userType === USER_TYPES.CUSTOMER ? "Customer Account" : "Franchise Operator"}
                </div>
              )}
            </div>

            <div className="auth-form-group">
              <label htmlFor="securityQuestion" className="auth-label">
                <Shield size={16} style={{ display: "inline", marginRight: "0.5rem" }} />
                Security Question
              </label>
              <select id="securityQuestion" name="securityQuestion" value={formData.securityQuestion} onChange={handleChange} className="auth-select">
                {SECURITY_QUESTIONS.map((question, index) => (
                  <option key={index} value={question}>
                    {question}
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-form-group">
              <label htmlFor="securityAnswer" className="auth-label">
                Security Answer
              </label>
              <input
                type="text"
                id="securityAnswer"
                name="securityAnswer"
                value={formData.securityAnswer}
                onChange={handleChange}
                required
                className="auth-input"
                placeholder="Enter your answer"
                autoComplete="off"
              />
              <p style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "0.5rem" }}>🔐 This will be used for account verification</p>
            </div>

            <button type="submit" disabled={isSubmitting} className="auth-button auth-button-primary">
              {isSubmitting ? (
                <>
                  <div className="auth-button-spinner"></div>
                  Creating Account...
                </>
              ) : (
                <>
                  Create My Account
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {/* Login link */}
          <div className="auth-divider">
            <span>Already have an account?</span>
          </div>

          <div className="auth-text-center">
            <p className="auth-text-sm">
              <Link to="/login" className="auth-link">
                Sign in to your existing account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Registration
