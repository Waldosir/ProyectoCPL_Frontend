import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './DatePages.css';

const DeleteDate = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await api.dates.read();
      setAppointments(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      await api.dates.delete(id);
      setSuccess('Appointment deleted successfully!');
      // Remove the deleted appointment from the list
      setAppointments(appointments.filter(app => app.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete appointment');
    }
  };

  return (
    <div className="date-page-container">
      <div className="date-page-content">
        <div className="page-header">
          <h2>Delete Appointment</h2>
          <button onClick={() => navigate('/home')} className="back-button">
            ← Back to Home
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {loading ? (
          <div className="loading">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="no-data">No appointments found</div>
        ) : (
          <div>
            <p className="warning-text">
              ⚠️ Click on the delete button to remove an appointment. This action cannot be undone.
            </p>
            <div className="appointments-list">
              {appointments.map((appointment) => (
                <div key={appointment.id} className="appointment-card">
                  <div className="appointment-header">
                    <h3>{appointment.patientName}</h3>
                    <span className="appointment-date">
                      {appointment.date} at {appointment.time}
                    </span>
                  </div>
                  <div className="appointment-details">
                    <p><strong>Doctor:</strong> {appointment.doctorName}</p>
                    <p><strong>Reason:</strong> {appointment.reason}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(appointment.id)}
                    className="delete-button"
                  >
                    Delete Appointment
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeleteDate;
