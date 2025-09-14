import React, { useState } from 'react';
import { concernAPI } from '../services/api';

const SupportCenter = () => {
  const [ticket, setTicket] = useState({
    bookingId: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setTicket({
      bookingId: '',
      message: ''
    });
    setSubmitted(false);
    setError('');
  };

  const handleChange = (e) => {
    setTicket({ ...ticket, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Submit concern using the API
      await concernAPI.submitConcern({
        booking_id: ticket.bookingId,
        message: ticket.message
      });
      
      console.log('Concern submitted successfully');
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting concern:', error);
      setError('Failed to submit concern. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = {
    maxWidth: '600px',
    margin: '40px auto',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: '700',
    marginBottom: '16px',
    color: '#111827',
    letterSpacing: '-0.025em',
  };

  const descriptionStyle = {
    fontSize: '16px',
    color: '#6B7280',
    marginBottom: '32px',
    lineHeight: '1.5',
  };

  const formGroupStyle = {
    marginBottom: '24px',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
    color: '#374151',
    fontSize: '14px',
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #E5E7EB',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border-color 0.15s ease-in-out',
    backgroundColor: '#F9FAFB',
    outline: 'none',
    '&:focus': {
      borderColor: '#3B82F6',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
    }
  };

  const textAreaStyle = {
    ...inputStyle,
    height: '150px',
    resize: 'vertical',
    lineHeight: '1.5',
  };

  const buttonStyle = {
    backgroundColor: loading ? '#93C5FD' : '#3B82F6',
    color: '#fff',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    cursor: loading ? 'not-allowed' : 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.15s ease-in-out',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    '&:hover': {
      backgroundColor: loading ? '#93C5FD' : '#2563EB',
    },
    '&:focus': {
      outline: 'none',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)',
    }
  };

  const resetButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#ffffff',
    color: '#3B82F6',
    border: '1px solid #3B82F6',
    marginLeft: '12px',
    '&:hover': {
      backgroundColor: '#F3F4F6',
    }
  };

  const successStyle = {
    backgroundColor: '#F0FDF4',
    color: '#166534',
    padding: '20px',
    borderRadius: '8px',
    fontSize: '16px',
    marginBottom: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    border: '1px solid #BBF7D0',
  };

  const errorStyle = {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    padding: '20px',
    borderRadius: '8px',
    fontSize: '16px',
    marginBottom: '24px',
    border: '1px solid #FECACA',
  };

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Customer Support Center</h2>
      <p style={descriptionStyle}>
        We're here to help! Submit your inquiries or report any issues related to your bookings.
      </p>

      {error && (
        <div style={errorStyle}>
          <span role="img" aria-label="error">⚠️</span> {error}
        </div>
      )}

      {submitted ? (
        <div>
          <div style={successStyle}>
            <span role="img" aria-label="success" style={{ fontSize: '32px' }}>✅</span>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontWeight: '500', marginBottom: '8px' }}>Support Request Submitted!</p>
              <p style={{ color: '#374151', fontSize: '14px' }}>
                A franchise operator will contact you shortly to assist with your concern.
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button onClick={resetForm} style={resetButtonStyle}>
              Submit Another Request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Booking ID</label>
            <input
              type="text"
              name="bookingId"
              value={ticket.bookingId}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="Enter your booking ID"
              disabled={loading}
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Message</label>
            <textarea
              name="message"
              value={ticket.message}
              onChange={handleChange}
              required
              style={textAreaStyle}
              placeholder="Please describe your issue in detail. Include any relevant information that might help us assist you better."
              disabled={loading}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="submit" style={buttonStyle} disabled={loading}>
              {loading ? (
                <span>
                  <span role="img" aria-label="loading" style={{ marginRight: '8px' }}>⏳</span>
                  Submitting...
                </span>
              ) : (
                <span>
                  <span role="img" aria-label="send" style={{ marginRight: '8px' }}>📨</span>
                  Submit Concern
                </span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default SupportCenter;
