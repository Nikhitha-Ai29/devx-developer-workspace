import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

export const issuesApi = {
  list: (params = {}) => api.get('/issues', { params }).then(({ data }) => data),
  create: (issue) => api.post('/issues', issue).then(({ data }) => data),
  update: (id, issue) => api.patch(`/issues/${id}`, issue).then(({ data }) => data),
  remove: (id) => api.delete(`/issues/${id}`).then(({ data }) => data),
}

export const notesApi = {
  list: (params = {}) => api.get('/notes', { params }).then(({ data }) => data),
  create: (note) => api.post('/notes', note).then(({ data }) => data),
  update: (id, note) => api.patch(`/notes/${id}`, note).then(({ data }) => data),
  remove: (id) => api.delete(`/notes/${id}`).then(({ data }) => data),
  setPinned: (id, isPinned) => api.patch(`/notes/${id}/pin`, { isPinned }).then(({ data }) => data),
}

export function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'Something went wrong.'
}
