const API_BASE = 'http://localhost:8000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  })
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || `Request failed: ${response.status}`)
  }
  return response.json()
}

export const api = {
  health: () => request('/api/health'),
  registerDoctor: (payload) => request('/api/doctors/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginDoctor: (payload) => request('/api/doctors/login', { method: 'POST', body: JSON.stringify(payload) }),
  listDoctors: () => request('/api/doctors'),
  listCases: (doctorId) => request(doctorId ? `/api/cases?doctor_id=${encodeURIComponent(doctorId)}` : '/api/cases'),
  createCase: (payload) => request('/api/cases', { method: 'POST', body: JSON.stringify(payload) }),
  getCase: (caseId) => request(`/api/cases/${caseId}`),
  listCaseSessions: (caseId) => request(`/api/cases/${caseId}/sessions`),
  updateCase: (caseId, payload) => request(`/api/cases/${caseId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  createSession: (payload) => request('/api/sessions', { method: 'POST', body: JSON.stringify(payload) }),
  getSession: (sessionId) => request(`/api/sessions/${sessionId}`),
  sendEvent: (sessionId, payload) => request(`/api/sessions/${sessionId}/event`, { method: 'POST', body: JSON.stringify(payload) }),
  finishSession: (sessionId, payload) => request(`/api/sessions/${sessionId}/finish`, { method: 'POST', body: JSON.stringify(payload) }),
  completeSession: (sessionId, payload) => request(`/api/sessions/${sessionId}/complete`, { method: 'POST', body: JSON.stringify(payload) }),
  getReport: (sessionId) => request(`/api/reports/system/${sessionId}`),
  getSystemReport: (sessionId) => request(`/api/reports/system/${sessionId}`),
  getDoctorReport: (sessionId) => request(`/api/reports/doctor/${sessionId}`),
  updateDoctorReport: (sessionId, payload) => request(`/api/reports/doctor/${sessionId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDoctorReport: (sessionId) => request(`/api/reports/doctor/${sessionId}`, { method: 'DELETE' }),
  updateDoctor: (doctorId, payload) => request(`/api/doctors/${doctorId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCase: (caseId) => request(`/api/cases/${caseId}`, { method: 'DELETE' }),
  deleteSession: (sessionId) => request(`/api/sessions/${sessionId}`, { method: 'DELETE' }),
  resetPassword: (payload) => request(`/api/doctors/reset-password`, { method: 'POST', body: JSON.stringify(payload) }),
  // Patient management
  listPatients: (doctorId) => request(doctorId ? `/api/patients?doctor_id=${encodeURIComponent(doctorId)}` : '/api/patients'),
  createPatient: (payload) => request('/api/patients', { method: 'POST', body: JSON.stringify(payload) }),
  getPatient: (patient_id) => request(`/api/patients/${patient_id}`),
  deletePatient: (patient_id, payload) => request(`/api/patients/${patient_id}`, { method: 'DELETE', body: JSON.stringify(payload) }),
}
