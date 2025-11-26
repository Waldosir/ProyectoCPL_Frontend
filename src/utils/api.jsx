// API configuration and utility functions

// Base URL for the API - update this to match your backend
// Vite exposes env vars on `import.meta.env`. Use `VITE_` prefix for custom vars.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8050';

// Helper function to get JWT token
const getToken = () => {
  return localStorage.getItem('jwt_token') || sessionStorage.getItem('jwt_token');
};

// Mask token for safe logging (show only a short prefix)
const maskToken = (t) => {
  if (!t) return null;
  return t.length > 10 ? `${t.slice(0,6)}...${t.slice(-4)}` : `${t}`;
};

// Helper function to create headers with JWT
const getHeaders = () => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Debug logging: show whether Authorization header is present (mask the token)
  try {
    if (import.meta.env.VITE_DEBUG_API === 'true') {
      const auth = headers['Authorization'] ? `Bearer ${maskToken(token)}` : 'none';
      console.debug('[api] getHeaders -> Authorization:', auth);
    }
  } catch {
    // ignore any issues accessing import.meta.env in non-Vite contexts
  }
  
  return headers;
};

// API functions
export const api = {
  // Login endpoint
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/authentication/login`, {
      mode: 'cors',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // send username field (which will contain the user's email)
      body: JSON.stringify({ username: email, password }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Login failed' }));
      throw new Error(error.message || 'Login failed');
    }

    return await response.json();
  },

  // Sign up endpoint
  sign: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/authentication/sign`, {
      mode: 'cors',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // send username field (which will contain the user's email)
      body: JSON.stringify({ username: email, password }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Sign up failed' }));
      throw new Error(error.message || 'Sign up failed');
    }

    return await response.json();
  },

  // Date management endpoints
  dates: {
    create: async (dateData) => {
      const response = await fetch(`${API_BASE_URL}/cita`, {
        mode: 'cors',
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(dateData),
      });

      if (!response.ok) {
        throw new Error('Failed to create date');
      }

      return await response.json();
    },

    read: async () => {
      const response = await fetch(`${API_BASE_URL}/cita`, {
        mode: 'cors',
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dates');
      }

      return await response.json();
    },

    update: async (id, dateData) => {
      const response = await fetch(`${API_BASE_URL}/cita/${id}`, {
        mode: 'cors',
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(dateData),
      });

      if (!response.ok) {
        throw new Error('Failed to update date');
      }

      return await response.json();
    },

    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/cita/${id}`, {
        mode: 'cors',
        method: 'DELETE',
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to delete date');
      }

      return await response.json();
    }
    ,

    readByPaciente: async (pacienteId) => {
      const response = await fetch(`${API_BASE_URL}/cita/paciente/${pacienteId}`, {
        mode: 'cors',
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dates for paciente');
      }

      return await response.json();
    }
  }
  ,

  // Medicos endpoint
  medicos: {
    read: async () => {
      const response = await fetch(`${API_BASE_URL}/medico`, {
        mode: 'cors',
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch medicos');
      }

      return await response.json();
    },

    get: async (id) => {
      const response = await fetch(`${API_BASE_URL}/medico/${id}`, {
        mode: 'cors',
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Failed to fetch medico' }));
        throw new Error(err.message || 'Failed to fetch medico');
      }

      return await response.json();
    },

    create: async (data) => {
      const res = await fetch(`${API_BASE_URL}/medico`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
      if (!res.ok) throw new Error('Failed to create medico');
      return await res.json();
    },

    update: async (id, data) => {
      const res = await fetch(`${API_BASE_URL}/medico/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
      if (!res.ok) throw new Error('Failed to update medico');
      return await res.json();
    },

    delete: async (id) => {
      const res = await fetch(`${API_BASE_URL}/medico/${id}`, { method: 'DELETE', headers: getHeaders() });
      if (!res.ok) throw new Error('Failed to delete medico');
      try { return await res.json(); } catch { return null; }
    }
  }
  ,

  pacientes: {
    read: async () => {
      const response = await fetch(`${API_BASE_URL}/paciente`, {
        mode: 'cors',
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        // Try to extract server-provided error info to aid debugging
        const body = await response.text().catch(() => '');
        let message = response.statusText || `status ${response.status}`;
        try {
          const parsed = JSON.parse(body);
          message = parsed.message || parsed.error || JSON.stringify(parsed) || message;
        } catch {
          if (body) message = body;
        }
        throw new Error(`Failed to fetch pacientes: ${message}`);
      }

      return await response.json();
    },
    create: async (data) => {
      const res = await fetch(`${API_BASE_URL}/paciente`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to create paciente' }));
        throw new Error(err.message || 'Failed to create paciente');
      }
      return await res.json();
    },
    update: async (id, data) => {
      const res = await fetch(`${API_BASE_URL}/paciente/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
      if (!res.ok) throw new Error('Failed to update paciente');
      return await res.json();
    },
    delete: async (id) => {
      const res = await fetch(`${API_BASE_URL}/paciente/${id}`, { method: 'DELETE', headers: getHeaders() });
      if (!res.ok) throw new Error('Failed to delete paciente');
      try { return await res.json(); } catch { return null; }
    }
  }
};
