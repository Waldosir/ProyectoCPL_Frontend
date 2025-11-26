import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './DatePages.css';

const ReadDate = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [patientName, setPatientName] = useState('');
  const [pacienteId, setPacienteId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // load pacientes and medicos for lookup and then load appointments
    let mounted = true;
    const fetchLists = async () => {
      try {
        const [pData, mData] = await Promise.all([api.pacientes.read(), api.medicos.read()]);
        if (mounted) {
          setPacientes(Array.isArray(pData) ? pData : []);
          setMedicos(Array.isArray(mData) ? mData : []);
        }
        // once lookup lists are ready, load appointments (mapped)
        await fetchAppointments();
      } catch (err) {
        console.error('Failed to load lookup lists', err);
      }
    };
    fetchLists();
    return () => { mounted = false; };
  }, []);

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

  const handlePatientChange = (e) => {
    const value = e.target.value;
    setPatientName(value);
    const v = String(value || '').trim();
    const matched = pacientes.find(p => {
      const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
      if (!v) return false;
      if (full.toLowerCase() === v.toLowerCase()) return true;
      if (p.curp && p.curp.toLowerCase() === v.toLowerCase()) return true;
      if (p.curp && `${full} (${p.curp})`.toLowerCase() === v.toLowerCase()) return true;
      return false;
    });
    if (matched) setPacienteId(String(matched.id)); else setPacienteId('');
  };

  const fetchAppointmentsByPaciente = async () => {
    setError('');
    if (!pacienteId) {
      setError('Please select a patient from the list');
      return;
    }
    setLoading(true);
    try {
      const citas = await api.dates.readByPaciente(pacienteId);
      // map citas to UI shape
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

  return (
    <div className="date-page-container">
      <div className="date-page-content">
        <div className="page-header">
          <h2>All Appointments</h2>
          <button onClick={() => navigate('/home')} className="back-button">
            ← Back to Home
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="search-row">
          <div className="form-group">
            <label htmlFor="searchPatient">Search by Patient (name and surname)</label>
            <input
              id="searchPatient"
              type="text"
              value={patientName}
              onChange={handlePatientChange}
              list="patientsList"
              placeholder="Type patient name and select"
            />
            <datalist id="patientsList">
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

        {loading ? (
          <div className="loading">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="no-data">No appointments found</div>
        ) : (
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadDate;
