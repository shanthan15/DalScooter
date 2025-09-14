import React, { useState, useEffect } from "react"
import { useLocation, Link } from "react-router-dom"
import { Menu, X, Zap, Settings, LogOut, ChevronDown, Home, Calendar, MessageSquare, Users, HelpCircle, Bike } from "lucide-react"
import { useAuth } from "../contexts/AuthContext"
import { USER_TYPES } from "../utils/constants"
import "../styles/Navbar.css"

const Navbar = () => {
  const { isAuthenticated, user, handleLogout } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  const userType = user?.userType || 'GUEST'
  const isHomePage = location.pathname === '/'
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobileMenuOpen && !event.target.closest(".mobile-menu-container")) {
        setIsMobileMenuOpen(false)
      }
      if (isUserMenuOpen && !event.target.closest(".user-menu-container")) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener("click", handleClickOutside)
    return () => document.removeEventListener("click", handleClickOutside)
  }, [isMobileMenuOpen, isUserMenuOpen])

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location])

  const navigationItems = {
    [USER_TYPES.CUSTOMER]: [
      { name: "Dashboard", href: "/customer-dashboard", icon: Zap },
      { name: "My Bookings", href: "/view-bookings", icon: Calendar },
      { name: "Support", href: "/support-center", icon: HelpCircle },
    ],
    [USER_TYPES.FRANCHISE]: [
      { name: "Dashboard", href: "/franchise-dashboard", icon: Zap },
      { name: "Manage Scooters", href: "/manage-scooters", icon: Bike },
      { name: "Feedbacks", href: "/view-feedbacks", icon: MessageSquare },
      // { name: "Support", href: "/support-center", icon: HelpCircle },
    ],
    [USER_TYPES.ADMIN]: [
      { name: "Dashboard", href: "/franchise-dashboard", icon: Zap },
      { name: "Manage Scooters", href: "/manage-scooters", icon: Bike },
      { name: "User Management", href: "/user-management", icon: Users },
      { name: "System Settings", href: "/settings", icon: Settings },
      { name: "Support", href: "/support-center", icon: HelpCircle },
    ],
    GUEST: [],
  }

  // Add Home link for all users and show navigation items only for authenticated users
  const homeLink = { name: "Home", href: "/", icon: Home }
  const currentNavItems = isHomePage ? [] : isAuthenticated ? 
    [homeLink, ...(navigationItems[userType] || [])] : 
    [homeLink]

  const getUserTypeLabel = (type) => {
    switch (type) {
      case USER_TYPES.FRANCHISE:
        return "Franchise"
      case USER_TYPES.ADMIN:
        return "Admin"
      case USER_TYPES.CUSTOMER:
        return "Customer"
      default:
        return "Guest"
    }
  }

  const getUserTypeBadgeClass = (type) => {
    switch (type) {
      case USER_TYPES.FRANCHISE:
        return "user-badge franchise"
      case USER_TYPES.ADMIN:
        return "user-badge admin"
      case USER_TYPES.CUSTOMER:
        return "user-badge customer"
      default:
        return "user-badge guest"
    }
  }

  // Check if a route is active
  const isActiveRoute = (href) => {
    if (href === '/' && location.pathname === '/') return true
    if (href !== '/' && location.pathname.startsWith(href)) return true
    
    // Special handling for dashboard routes
    if (href === '/customer-dashboard' && location.pathname === '/dashboard' && userType === USER_TYPES.CUSTOMER) return true
    if (href === '/franchise-dashboard' && location.pathname === '/dashboard' && (userType === USER_TYPES.FRANCHISE || userType === USER_TYPES.ADMIN)) return true
    
    return false
  }

  return (
    <header className={`navbar-header ${scrolled ? 'scrolled' : ''} ${isHomePage ? 'home-page' : ''}`}>
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Logo */}
          <div className="logo-section">
            <Link to="/" className="logo-icon">
              <Zap />
            </Link>
            <div className="logo-text">
              <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                <h1 className="logo-title">DALScooter</h1>
                <p className="logo-subtitle">Smart Mobility</p>
              </Link>
            </div>
          </div>

          {/* Desktop Navigation - Only show if user is authenticated and not on home page */}
          {isAuthenticated && (
            <nav className="desktop-nav">
              {currentNavItems.map((item) => {
                const IconComponent = item.icon
                const isActive = isActiveRoute(item.href)
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <IconComponent size={16} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
          )}

                      {/* Right Side */}
            <div className="navbar-actions">
              {isHomePage && !isAuthenticated ? (
                /* On home page for guests, show Sign In and Get Started */
                <div className="auth-buttons">
                  <Link to="/login" className="btn-secondary">
                    Sign in
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Get started
                  </Link>
                </div>
              ) : isAuthPage ? (
                /* On auth pages, show Home button */
                <div className="auth-buttons">
                  <Link to="/" className="btn-primary">
                    <Home style={{ marginRight: '0.5rem' }} />
                    Home
                  </Link>
                </div>
              ) : isAuthenticated ? (
                /* For authenticated users on non-home pages */
                <>
                  {/* Search Button */}
                  {/* <button className="icon-button" title="Search">
                    <Search />
                  </button> */}

                  {/* Notifications Button */}
                  {/* <button className="icon-button" title="Notifications">
                    <Bell />
                    <span className="notification-badge"></span>
                  </button> */}

                  {/* User Menu */}
                  <div className="user-menu-container">
                    <button
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      className="user-menu-button"
                    >
                      <img
                        src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=3b82f6&color=fff`}
                        alt={user?.name}
                        className="user-avatar"
                      />
                      <div className="user-info">
                        <div className="user-name">{user?.name}</div>
                        <div className="user-role">{getUserTypeLabel(userType)}</div>
                      </div>
                      <ChevronDown className={`chevron-icon ${isUserMenuOpen ? 'open' : ''}`} />
                    </button>

                    {/* User Dropdown */}
                    {isUserMenuOpen && (
                      <div className="user-dropdown">
                        {/* User Info */}
                        <div className="user-dropdown-header">
                          <div className="user-dropdown-info">
                            <img
                              src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=3b82f6&color=fff`}
                              alt={user?.name}
                              className="user-dropdown-avatar"
                            />
                            <div className="user-dropdown-details">
                              <p className="user-dropdown-name">{user?.name}</p>
                              <p className="user-dropdown-email">{user?.email}</p>
                              <span className={getUserTypeBadgeClass(userType)}>
                                {getUserTypeLabel(userType)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="dropdown-menu">
                          {/* Quick Dashboard Access */}
                          {/* <div className="dropdown-divider"></div>
                          <Link 
                            to="/dashboard" 
                            className="dropdown-item" 
                            onClick={() => setIsUserMenuOpen(false)}
                          >
                            <Home />
                            <span>Go to Dashboard</span>
                          </Link> */}
                          
                          {/* Quick access to scooter management for franchise users */}
                          {/* {(userType === USER_TYPES.FRANCHISE || userType === USER_TYPES.ADMIN) && (
                            <Link to="/manage-scooters" className="dropdown-item" onClick={() => setIsUserMenuOpen(false)}>
                              <Bike />
                              <span>Quick Scooter Access</span>
                            </Link>
                          )}
                           */}
                          <div className="dropdown-divider"></div>
                          <button onClick={handleLogout} className="dropdown-item logout">
                            <LogOut />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* For guests on non-home, non-auth pages */
                <div className="auth-buttons">
                  <Link to="/" className="btn-primary">
                    <Home style={{ marginRight: '0.5rem' }} />
                    Home
                  </Link>
                </div>
              )}

            {/* Mobile Menu Button - Only show for authenticated users with navigation items */}
            {isAuthenticated && !isHomePage && !isAuthPage && currentNavItems.length > 0 && (
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="mobile-menu-button"
              >
                {isMobileMenuOpen ? <X /> : <Menu />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu - Only show for authenticated users */}
      {isMobileMenuOpen && isAuthenticated && !isHomePage && !isAuthPage && currentNavItems.length > 0 && (
        <div className="mobile-menu mobile-menu-container">
          <div className="mobile-menu-content">
            {currentNavItems.map((item) => {
              const IconComponent = item.icon
              const isActive = isActiveRoute(item.href)
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`mobile-nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ textDecoration: 'none' }}
                >
                  <IconComponent size={16} />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar