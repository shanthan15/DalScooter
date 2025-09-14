import React from "react"
import { TrendingUp, ExternalLink } from "lucide-react"

const QuickSightDashboard = () => {
  const openQuickSightConsole = () => {
    window.open("https://us-east-1.quicksight.aws.amazon.com/sn/start", "_blank")
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
          DALScooter Analytics Dashboard
        </h2>
        <button 
          onClick={openQuickSightConsole} 
          className="quicksight-console-btn"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Console</span>
        </button>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <iframe
          src="https://us-east-1.quicksight.aws.amazon.com/sn/embed/share/accounts/194722403071/dashboards/549ad0e0-d787-4032-b157-59b676a849f5?directory_alias=my-cloud-quicksight"
          width="100%"
          height="600"
          frameBorder="0"
          className="w-full"
          title="QuickSight Dashboard"
        />
      </div>
    </div>
  )
}

export default QuickSightDashboard