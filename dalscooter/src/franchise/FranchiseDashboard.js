// dalscooter/src/franchise/FranchiseDashboard.js
import React from "react"
import { useAuth } from "../contexts/AuthContext"
import QuickSightDashboard from "./RenderQuickSightTab"
import "../styles/dashboard.css"

const FranchiseDashboard = () => {
  const { user } = useAuth()

  return (
    <div className="franchise-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1 className="text-2xl font-bold">Franchise Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.name || "Franchise Operator"}</p>
          </div>
        </div>
        <QuickSightDashboard />
      </div>
    </div>
  )
}

export default FranchiseDashboard