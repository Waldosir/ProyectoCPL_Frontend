import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './DatePages.css';

const CreateDate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    patientName: '',
    pacienteId: '',
    doctorName: '',
    medicoId: '',
    date: '',
    time: '',
    reason: ''
  });
  const [medicos, setMedicos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const debounceRef = useRef(null);
  const blurTimeoutRef = useRef(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  useEffect(() => {
    let mounted = true;
    const fetchMedicos = async () => {
      try {
        const data = await api.medicos.read();
        if (mounted) setMedicos(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load medicos', err);
      }
    };

    const fetchPacientes = async () => {
      try {
        const data = await api.pacientes.read();
        if (mounted) setPacientes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load pacientes', err);
      }
    };

    fetchMedicos();
    fetchPacientes();

    return () => { mounted = false; };
  }, []);

  // Helper to reload pacientes when user focuses the patient input (avoids stale list)
  const refreshPacientes = async () => {
    setRefreshing(true);
    try {
      const data = await api.pacientes.read();
      setPacientes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to refresh pacientes', err);
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch suggestions from backend (client-side filter over full list)
  const fetchSuggestions = async (q) => {
    if (!q || String(q).trim().length < 1) {
      setSuggestions([]);
      return;
    }

    setLoadingSuggestions(true);
    try {
      // Currently backend provides full paciente list; fetch it and filter client-side.
      const all = await api.pacientes.read();
      const list = Array.isArray(all) ? all : [];
      const term = String(q).trim().toLowerCase();
      const filtered = list.filter(p => {
        const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim().toLowerCase();
        if (full.includes(term)) return true;
        if (p.curp && p.curp.toLowerCase().includes(term)) return true;
        if ((p.correo || '').toLowerCase().includes(term)) return true;
        return false;
      }).slice(0, 10); // limit suggestions
      setSuggestions(filtered);
    } catch (err) {
      console.error('Failed to fetch suggestions', err);
      setSuggestions([]);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handlePatientChange = (e) => {
    const value = e.target.value;
    // set the typed name
    setFormData({
      ...formData,
      patientName: value
    });

    // try to find an exact match in pacientes to set pacienteId
    const matched = pacientes.find(p => {
      const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
      // accept match by full name (case-insensitive), by CURP, or by combined "Name (CURP)"
      const v = String(value || '').trim();
      if (!v) return false;
      if (full.toLowerCase() === v.toLowerCase()) return true;
      if (p.curp && p.curp.toLowerCase() === v.toLowerCase()) return true;
      if (p.curp && `${full} (${p.curp})`.toLowerCase() === v.toLowerCase()) return true;
      return false;
    });

    if (matched) {
      setFormData(prev => ({ ...prev, pacienteId: String(matched.id) }));
    } else {
      setFormData(prev => ({ ...prev, pacienteId: '' }));
    }

    // debounce suggestion fetching
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  const selectSuggestion = (p) => {
    const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
    setFormData(prev => ({ ...prev, patientName: full, pacienteId: String(p.id) }));
    setSuggestions([]);
  };

  const handlePatientBlur = () => {
    // delay clearing suggestions to allow click selection
    blurTimeoutRef.current = setTimeout(() => setSuggestions([]), 200);
  };

  const handlePatientFocus = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    // refresh and show suggestions for current value
    refreshPacientes();
    if (formData.patientName) fetchSuggestions(formData.patientName);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validate required ids
      if (!formData.pacienteId) {
        throw new Error('Please select a patient from the list');
      }
      if (!formData.medicoId) {
        throw new Error('Please select a doctor');
      }
      if (!formData.date || !formData.time) {
        throw new Error('Please choose date and time');
      }

      // Build payload expected by backend
      const fechaYHora = `${formData.date}T${formData.time}:00`; // e.g. 2025-11-30T14:00:00

      const payload = {
        paciente_id: Number(formData.pacienteId),
        medico_id: Number(formData.medicoId),
        fecha_y_hora: fechaYHora
      };

      // include the reason under the JSON key "reason-visit"
      payload["reason-visit"] = formData.reason;

      await api.dates.create(payload);
      setSuccess('Appointment created successfully!');
      setTimeout(() => {
        navigate('/home');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to create appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="date-page-container">
      <div className="date-page-content">
        <div className="page-header">
          <h2>Create New Appointment</h2>
          <button onClick={() => navigate('/home')} className="back-button">
            ← Back to Home
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="date-form" autoComplete="off">
          <div className="form-group">
            <label htmlFor="patientName">Patient Name</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="text"
                id="patientName"
                name="patientName"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={formData.patientName}
                onChange={handlePatientChange}
                onFocus={handlePatientFocus}
                onBlur={handlePatientBlur}
                list="patientsList"
                required
                placeholder="Enter patient name"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                onClick={refreshPacientes}
                disabled={refreshing}
                className="btn"
                title="Refresh patient list"
              >
                {refreshing ? '...' : 'Refrescar'}
              </button>
            </div>
          </div>

          <datalist id="patientsList">
            {pacientes.reduce((acc, p) => {
              const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
              acc.push(<option key={`n-${p.id}`} value={full} />);
              if (p.curp) acc.push(<option key={`c-${p.id}`} value={p.curp} />);
              return acc;
            }, [])}
          </datalist>

          {/* Suggestions dropdown (click to select) */}
          {suggestions && suggestions.length > 0 && (
            <div className="suggestions-list" style={{ border: '1px solid #ddd', borderRadius: 4, marginTop: 6, maxHeight: 220, overflowY: 'auto', background: '#fff' }}>
              {loadingSuggestions && <div style={{ padding: 8, fontSize: 12 }}>Buscando...</div>}
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {suggestions.map(p => {
                  const full = `${p.nombre} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`.trim();
                  return (
                    <li key={p.id} style={{ padding: 8, borderTop: '1px solid #f0f0f0', cursor: 'pointer' }} onMouseDown={() => selectSuggestion(p)}>
                      <div style={{ fontWeight: 600 }}>{full}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{p.curp || p.correo || ''}</div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="doctorName">Doctor Name</label>
            <select
              id="doctorName"
              name="medicoId"
              value={formData.medicoId}
              onChange={(e) => {
                const selectedId = e.target.value;
                const selected = medicos.find(m => String(m.id) === String(selectedId));
                setFormData({
                  ...formData,
                  medicoId: selected ? String(selected.id) : '',
                  doctorName: selected ? `${selected.nombre} ${selected.apellidoPaterno || ''} ${selected.apellidoMaterno || ''}`.trim() : ''
                });
              }}
              required
            >
              <option value="">-- Select a doctor --</option>
              {medicos.map((m) => (
                <option key={m.id} value={String(m.id)}>
                  {`${m.nombre} ${m.apellidoPaterno || ''} ${m.apellidoMaterno || ''}`.trim()} {m.especialidad ? `- ${m.especialidad}` : ''}
                </option>
              ))}
            </select>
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
              placeholder="Enter reason for appointment"
              rows="4"
            />
          </div>

          <button type="submit" disabled={loading} className="submit-button">
            {loading ? 'Creating...' : 'Create Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateDate;
