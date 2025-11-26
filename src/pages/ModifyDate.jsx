import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './DatePages.css';

const ModifyDate = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [patientNameSearch, setPatientNameSearch] = useState('');
  const [pacienteIdSearch, setPacienteIdSearch] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [formData, setFormData] = useState({
    patientName: '',
    pacienteId: '',
    doctorName: '',
    medicoId: '',
    date: '',
    time: '',
    reason: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // fetch all citas and map to UI shape
  async function fetchAppointments() {
    try {
      setLoading(true);
      const citas = await api.dates.read();
      const mapped = (Array.isArray(citas) ? citas : []).map(cita => {
        const fecha = cita.fecha_y_hora || cita.fechaYHora || cita['fecha_y_hora'];
        let date = '';
        let time = '';
        if (fecha) {
          const parts = String(fecha).split('T');
          date = parts[0] || '';
          time = parts[1] ? parts[1].slice(0,5) : '';
        }
        const medico = medicos.find(m => String(m.id) === String(cita.medico_id || cita.medicoId));
        const doctorName = medico ? `${medico.nombre} ${medico.apellidoPaterno || ''} ${medico.apellidoMaterno || ''}`.trim() : String(cita.medico_id || cita.medicoId);
        const paciente = pacientes.find(p => String(p.id) === String(cita.paciente_id || cita.pacienteId));
        const patientName = paciente ? `${paciente.nombre} ${paciente.apellidoPaterno || ''} ${paciente.apellidoMaterno || ''}`.trim() : String(cita.paciente_id || cita.pacienteId);
        const reason = cita['reason-visit'] || cita.reasonVisit || cita.reason || cita['reason_visit'] || '';
        return {
          id: cita.id,
          pacienteId: cita.paciente_id || cita.pacienteId,
          medicoId: cita.medico_id || cita.medicoId,
          patientName,
          doctorName,
          date,
          time,
          reason
        };
      });
      setAppointments(mapped);
    } catch (err) {
      setError(err.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // load pacientes and medicos first, then appointments
    let mounted = true;
    const fetchLists = async () => {
      try {
        const [pData, mData] = await Promise.all([api.pacientes.read(), api.medicos.read()]);
        if (mounted) {
          setPacientes(Array.isArray(pData) ? pData : []);
          setMedicos(Array.isArray(mData) ? mData : []);
        }
        await fetchAppointments();
      } catch (err) {
        console.error('Failed to load lookup lists', err);
      }
    };
    fetchLists();
    return () => { mounted = false; };
  }, []);
  

  const handleSelectAppointment = (appointment) => {
    setSelectedAppointment(appointment);
    setFormData({
      patientName: appointment.patientName,
      pacienteId: appointment.pacienteId,
      doctorName: appointment.doctorName,
      medicoId: appointment.medicoId,
      date: appointment.date,
      time: appointment.time,
      reason: appointment.reason
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePatientSearchChange = (e) => {
    const value = e.target.value;
    setPatientNameSearch(value);
    const v = String(value || '').trim();
    const matched = pacientes.find(p => {
      const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
      if (!v) return false;
      if (full.toLowerCase() === v.toLowerCase()) return true;
      if (p.curp && p.curp.toLowerCase() === v.toLowerCase()) return true;
      if (p.curp && `${full} (${p.curp})`.toLowerCase() === v.toLowerCase()) return true;
      return false;
    });
    if (matched) setPacienteIdSearch(String(matched.id)); else setPacienteIdSearch('');
  };

  const fetchAppointmentsByPaciente = async () => {
    setError('');
    if (!pacienteIdSearch) {
      setError('Please select a patient from the list');
      return;
    }
    setLoading(true);
    try {
      const citas = await api.dates.readByPaciente(pacienteIdSearch);
      const mapped = (Array.isArray(citas) ? citas : []).map(cita => {
        const fecha = cita.fecha_y_hora || cita.fechaYHora || cita['fecha_y_hora'];
        let date = '';
        let time = '';
        if (fecha) {
          const parts = String(fecha).split('T');
          date = parts[0] || '';
          time = parts[1] ? parts[1].slice(0,5) : '';
        }
        const medico = medicos.find(m => String(m.id) === String(cita.medico_id || cita.medicoId));
        const doctorName = medico ? `${medico.nombre} ${medico.apellidoPaterno || ''} ${medico.apellidoMaterno || ''}`.trim() : String(cita.medico_id || cita.medicoId);
        const paciente = pacientes.find(p => String(p.id) === String(cita.paciente_id || cita.pacienteId));
        const patientName = paciente ? `${paciente.nombre} ${paciente.apellidoPaterno || ''} ${paciente.apellidoMaterno || ''}`.trim() : String(cita.paciente_id || cita.pacienteId);
        const reason = cita['reason-visit'] || cita.reasonVisit || cita.reason || cita['reason_visit'] || '';
        return {
          id: cita.id,
          pacienteId: cita.paciente_id || cita.pacienteId,
          medicoId: cita.medico_id || cita.medicoId,
          patientName,
          doctorName,
          date,
          time,
          reason
        };
      });
      setAppointments(mapped);
    } catch (err) {
      setError(err.message || 'Failed to fetch appointments for patient');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (!selectedAppointment) throw new Error('No appointment selected');
      if (!formData.pacienteId) throw new Error('Paciente id missing');
      if (!formData.medicoId) throw new Error('Medico id missing');
      if (!formData.date || !formData.time) throw new Error('Date and time required');

      const fechaYHora = `${formData.date}T${formData.time}:00`;
      const payload = {
        paciente_id: Number(formData.pacienteId),
        medico_id: Number(formData.medicoId),
        fecha_y_hora: fechaYHora,
        'reason-visit': formData.reason
      };

      await api.dates.update(selectedAppointment.id, payload);
      setSuccess('Appointment updated successfully!');
      setTimeout(() => {
        navigate('/home');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to update appointment');
    }
  };

  return (
    <div className="date-page-container">
      <div className="date-page-content">
        <div className="page-header">
          <h2>Modify Appointment</h2>
          <button onClick={() => navigate('/home')} className="back-button">
            ← Back to Home
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {loading ? (
          <div className="loading">Loading appointments...</div>
        ) : !selectedAppointment ? (
          <div>
                <h3>Select an appointment to modify:</h3>

                <div className="search-row">
                  <div className="form-group">
                    <label htmlFor="searchPatient">Search by Patient (name and surname)</label>
                    <input
                      id="searchPatient"
                      type="text"
                      value={patientNameSearch}
                      onChange={handlePatientSearchChange}
                      list="patientsListModify"
                      placeholder="Type patient name and select"
                    />
                    <datalist id="patientsListModify">
                      {pacientes.map(p => {
                        const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
                        return [
                          <option key={`n-${p.id}`} value={full} />,
                          p.curp ? <option key={`c-${p.id}`} value={p.curp} /> : null
                        ];
                      })}
                    </datalist>
                  </div>
                  <div className="form-group search-buttons">
                    <button onClick={fetchAppointmentsByPaciente} className="submit-button">Search</button>
                    <button onClick={fetchAppointments} className="back-button" style={{marginLeft: '8px'}}>Show all</button>
                  </div>
                </div>
            {appointments.length === 0 ? (
              <div className="no-data">No appointments found</div>
            ) : (
              <div className="appointments-list">
                {appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="appointment-card clickable"
                    onClick={() => handleSelectAppointment(appointment)}
                  >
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
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="date-form">
            <div className="form-group">
              <label htmlFor="patientName">Patient Name</label>
              <input
                type="text"
                id="patientName"
                name="patientName"
                value={formData.patientName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="doctorName">Doctor Name</label>
              <input
                type="text"
                id="doctorName"
                name="doctorName"
                value={formData.doctorName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="time">Time</label>
                <input
                  type="time"
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reason">Reason for Visit</label>
              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                rows="4"
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="cancel-button"
              >
                Cancel
              </button>
              <button type="submit" className="submit-button">
                Update Appointment
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ModifyDate;
