import React, { useState, useEffect } from "react"
import { Search, Plus, Edit3, Trash2, Eye, X } from "lucide-react"
import { vehicleAPI } from "../services/api"
import "../styles/ManageScooter.css"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"

const ManageScooters = () => {
  const [scooters, setScooters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedScooter, setSelectedScooter] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    vehicle_type: "",
    access_code: "",
    hourly_rate: "",
    features: "",
    discount_code: "",
  })
  const [formErrors, setFormErrors] = useState({
    vehicle_type: "",
    access_code: "",
    hourly_rate: "",
    features: "",
    discount_code: "",
  })

  // Fetch vehicles on component mount
  useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await vehicleAPI.getAllVehicles()
      setScooters(response.vehicles || [])
    } catch (err) {
      setError(`Failed to fetch vehicles: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Map API data to display format
  const mapVehicleToScooter = (vehicle) => ({
    id: vehicle.vehicle_id,
    model: vehicle.vehicle_type,
    hourlyRate: vehicle.hourly_rate,
    features: vehicle.features,
    accessCode: vehicle.access_code,
    discountCode: vehicle.discount_code,
    createdAt: vehicle.created_at,
    updatedAt: vehicle.updated_at,
  })

  // Filter scooters based on search
  const filteredScooters = scooters.map(mapVehicleToScooter).filter((scooter) => {
    const matchesSearch =
      scooter.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scooter.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scooter.accessCode.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesSearch
  })

  const handleView = (scooter) => {
    setSelectedScooter(scooter)
    setShowViewModal(true)
  }

  const handleAdd = () => {
    setFormData({
      vehicle_type: "",
      access_code: "",
      hourly_rate: "",
      features: "",
      discount_code: "",
    })
    setFormErrors({}) // Clear errors on new add
    setShowAddModal(true)
  }

  const handleEdit = (scooter) => {
    setFormData({
      vehicle_type: scooter.model,
      access_code: scooter.accessCode || "",
      hourly_rate: scooter.hourlyRate || "",
      features: scooter.features || "",
      discount_code: scooter.discountCode || "",
    })
    setFormErrors({}) // Clear errors on edit
    setSelectedScooter(scooter)
    setShowEditModal(true)
  }

  const handleDelete = (scooter) => {
    setSelectedScooter(scooter)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!selectedScooter) return

    setSubmitting(true)
    setError(null)

    try {
      await vehicleAPI.deleteVehicle(selectedScooter.id)
      setShowDeleteModal(false)
      setSelectedScooter(null)
      await fetchVehicles() // Refresh the list
    } catch (err) {
      setError(`Failed to delete vehicle: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  const validateForm = () => {
    const errors = {}

    // Vehicle type validation
    if (!formData.vehicle_type) {
      errors.vehicle_type = "Vehicle type is required"
    }

    // Access code validation (only for new vehicles)
    if (showAddModal && !formData.access_code) {
      errors.access_code = "Access code is required"
    } else if (showAddModal && formData.access_code.length < 6) {
      errors.access_code = "Access code must be at least 6 characters"
    }

    // Hourly rate validation
    if (!formData.hourly_rate) {
      errors.hourly_rate = "Hourly rate is required"
    } else if (parseFloat(formData.hourly_rate) <= 0) {
      errors.hourly_rate = "Hourly rate must be greater than 0"
    }

    // Features validation
    if (formData.features && formData.features.length > 200) {
      errors.features = "Features cannot exceed 200 characters"
    }

    // Discount code validation (if provided)
    if (formData.discount_code && !formData.discount_code.match(/^DISC-[A-Z0-9]{3,}$/)) {
      errors.discount_code = "Discount code must follow format: DISC-XXX"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()

    // Validate form before submission
    if (!validateForm()) {
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      if (showAddModal) {
        // Create new vehicle
        await vehicleAPI.createVehicle(formData)
        setShowAddModal(false)
        await fetchVehicles() // Refresh the list
      } else if (showEditModal) {
        // Update existing vehicle
        const updates = {
          hourly_rate: formData.hourly_rate,
          features: formData.features,
          discount_code: formData.discount_code,
        }
        await vehicleAPI.updateVehicle(selectedScooter.id, updates)
        setShowEditModal(false)
        await fetchVehicles() // Refresh the list
      }

      setFormData({
        vehicle_type: "",
        access_code: "",
        hourly_rate: "",
        features: "",
        discount_code: "",
      })
      setFormErrors({})
    } catch (err) {
      setError(`Failed to ${showAddModal ? "create" : "update"} vehicle: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error when user starts typing
    setFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }))
  }

  const closeAllModals = () => {
    setShowViewModal(false)
    setShowAddModal(false)
    setShowEditModal(false)
    setShowDeleteModal(false)
    setSelectedScooter(null)
    setError(null)
  }

  // Calculate stats
  const mappedScooters = scooters.map(mapVehicleToScooter)
  const stats = {
    total: mappedScooters.length,
    gyroscooter: mappedScooters.filter((s) => s.model === "gyroscooter").length,
    escooter: mappedScooters.filter((s) => s.model === "escooter").length,
    ebike: mappedScooters.filter((s) => s.model === "ebike").length,
  }

  if (loading) {
    return (
      <div className="manage-scooters">
        <div className="container">
          <LoadingSpinner />
        </div>
      </div>
    )
  }

  return (
    <div className="manage-scooters">
      <div className="container">
        {/* Header */}
        <div className="header">
          <h1 className="header-title">Manage Scooters</h1>
          <p className="header-subtitle">Monitor and manage your scooter fleet</p>
        </div>

        {/* Error Alert */}
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Vehicles</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-value-green">{stats.gyroscooter}</div>
            <div className="stat-label">Gyroscooters</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-value-blue">{stats.escooter}</div>
            <div className="stat-label">E-Scooters</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-value-orange">{stats.ebike}</div>
            <div className="stat-label">E-Bikes</div>
          </div>
        </div>

        {/* Controls */}
        <div className="controls-panel">
          <div className="controls-content">
            <div className="search-container">
              <Search className="search-icon" />
              <input type="text" placeholder="Search vehicles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            </div>
            <button onClick={handleAdd} className="add-button">
              <Plus className="add-icon" />
              Add Scooter
            </button>
            <button onClick={fetchVehicles} className="add-button" style={{ marginLeft: "10px" }}>
              Refresh
            </button>
          </div>
        </div>

        {/* Vehicles Table */}
        <div className="table-container">
          <div className="table-wrapper">
            <table className="scooters-table">
              <thead className="table-header">
                <tr>
                  <th className="table-th">No.</th>
                  <th className="table-th">Scooter Type</th>
                  <th className="table-th">Rate & Features</th>
                  <th className="table-th">Access Code</th>
                  <th className="table-th">Discount</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {filteredScooters.map((scooter, index) => (
                  <tr key={scooter.id} className="table-row">
                    <td className="table-cell">
                      <div className="scooter-id">{index + 1}</div>
                    </td>
                    <td className="table-cell">
                      <div className={`vehicle-type-tag tag-${scooter.model.toLowerCase()}`}>
                        {scooter.model}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="rate-info">${scooter.hourlyRate}/hr</div>
                      <div className="features-info">{scooter.features}</div>
                    </td>
                    <td className="table-cell">
                      <div className="access-code">{scooter.accessCode}</div>
                    </td>
                    <td className="table-cell">
                      <div className="discount-code">{scooter.discountCode || "None"}</div>
                    </td>
                    <td className="table-cell">
                      <div className="actions-container">
                        <button onClick={() => handleView(scooter)} className="action-button action-button-blue" title="View Details">
                          <Eye className="action-icon" />
                        </button>
                        <button onClick={() => handleEdit(scooter)} className="action-button action-button-green" title="Edit">
                          <Edit3 className="action-icon" />
                        </button>
                        <button onClick={() => handleDelete(scooter)} className="action-button action-button-red" title="Delete Scooter">
                          <Trash2 className="action-icon" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Modal */}
        {showViewModal && selectedScooter && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">{selectedScooter.id} Details</h3>
                <button onClick={closeAllModals} className="modal-close">
                  <X className="close-icon" />
                </button>
              </div>

              <div className="modal-body">
                <div className="modal-field">
                  <label className="modal-label">Scooter Type</label>
                  <p className="modal-value">{selectedScooter.model}</p>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Hourly Rate</label>
                  <p className="modal-value">${selectedScooter.hourlyRate}</p>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Features</label>
                  <p className="modal-value">{selectedScooter.features}</p>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Access Code</label>
                  <p className="modal-value">{selectedScooter.accessCode}</p>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Discount Code</label>
                  <p className="modal-value">{selectedScooter.discountCode || "None"}</p>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Created</label>
                  <p className="modal-value">{new Date(selectedScooter.createdAt).toLocaleString()}</p>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Last Updated</label>
                  <p className="modal-value">{new Date(selectedScooter.updatedAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  onClick={() => {
                    setShowViewModal(false)
                    handleEdit(selectedScooter)
                  }}
                  className="modal-button modal-button-primary"
                >
                  Edit Scooter
                </button>
                <button onClick={closeAllModals} className="modal-button modal-button-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Modal */}
        {(showAddModal || showEditModal) && (
          <div className="modal-overlay">
            <div className="modal-content modal-form">
              <div className="modal-header">
                <h3 className="modal-title">{showAddModal ? "Add New Scooter" : "Edit Scooter"}</h3>
                <button onClick={closeAllModals} className="modal-close">
                  <X className="close-icon" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="modal-body">
                <div className="form-field">
                  <label className="form-label">Scooter Type *</label>
                  <select
                    name="vehicle_type"
                    value={formData.vehicle_type}
                    onChange={handleFormChange}
                    className={`form-input ${formErrors.vehicle_type ? "form-input-error" : ""}`}
                    required
                    disabled={showEditModal}
                  >
                    <option value="">Select Scooter Type</option>
                    <option value="gyroscooter">Gyroscooter</option>
                    <option value="escooter">E-Scooter</option>
                    <option value="ebike">E-Bike</option>
                  </select>
                  {formErrors.vehicle_type && <div className="form-error">{formErrors.vehicle_type}</div>}
                </div>

                {showAddModal && (
                  <div className="form-field">
                    <label className="form-label">Access Code *</label>
                    <input
                      type="text"
                      name="access_code"
                      value={formData.access_code}
                      onChange={handleFormChange}
                      className={`form-input ${formErrors.access_code ? "form-input-error" : ""}`}
                      placeholder="Enter access code"
                      required
                    />
                    {formErrors.access_code && <div className="form-error">{formErrors.access_code}</div>}
                  </div>
                )}

                <div className="form-field">
                  <label className="form-label">Hourly Rate *</label>
                  <input
                    type="number"
                    name="hourly_rate"
                    value={formData.hourly_rate}
                    onChange={handleFormChange}
                    className={`form-input ${formErrors.hourly_rate ? "form-input-error" : ""}`}
                    placeholder="Enter hourly rate"
                    step="0.01"
                    min="0"
                    required
                  />
                  {formErrors.hourly_rate && <div className="form-error">{formErrors.hourly_rate}</div>}
                </div>

                <div className="form-field">
                  <label className="form-label">Features</label>
                  <textarea
                    name="features"
                    value={formData.features}
                    onChange={handleFormChange}
                    className={`form-input ${formErrors.features ? "form-input-error" : ""}`}
                    placeholder="Enter features (e.g., LED lights, compact design)"
                    rows="3"
                  />
                  {formErrors.features && <div className="form-error">{formErrors.features}</div>}
                </div>

                <div className="form-field">
                  <label className="form-label">Discount Code</label>
                  <input
                    type="text"
                    name="discount_code"
                    value={formData.discount_code}
                    onChange={handleFormChange}
                    className={`form-input ${formErrors.discount_code ? "form-input-error" : ""}`}
                    placeholder="Enter discount code (format: DISC-XXX)"
                  />
                  {formErrors.discount_code && <div className="form-error">{formErrors.discount_code}</div>}
                </div>
              </form>

              <div className="modal-footer">
                <button type="submit" onClick={handleFormSubmit} className="modal-button modal-button-primary" disabled={submitting}>
                  {submitting ? "Saving..." : showAddModal ? "Add Scooter" : "Update Scooter"}
                </button>
                <button onClick={closeAllModals} className="modal-button modal-button-secondary" disabled={submitting}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedScooter && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Confirm Delete</h3>
                <button onClick={closeAllModals} className="modal-close">
                  <X className="close-icon" />
                </button>
              </div>

              <div className="modal-body">
                <div className="modal-field">
                  <p className="modal-value">
                    Are you sure you want to delete scooter <strong>{selectedScooter.id}</strong>?
                  </p>
                  <p className="modal-value" style={{ color: "#e74c3c", marginTop: "10px" }}>
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="modal-footer">
                <button onClick={confirmDelete} className="modal-button modal-button-red" disabled={submitting}>
                  {submitting ? "Deleting..." : "Delete Scooter"}
                </button>
                <button onClick={closeAllModals} className="modal-button modal-button-secondary" disabled={submitting}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ManageScooters
