const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function signup(payload) {
  return fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(res => res.json());
}

export async function login(payload) {
  return fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(res => res.json());
}

export async function fetchProjects(token) {
  return fetch(`${API_URL}/projects`, { headers: authHeaders(token) }).then(res => res.json());
}

export async function createProject(token, payload) {
  return fetch(`${API_URL}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  }).then(res => res.json());
}

export async function fetchProjectDetails(token, id) {
  return fetch(`${API_URL}/projects/${id}`, { headers: authHeaders(token) }).then(res => res.json());
}

export async function createTask(token, projectId, payload) {
  return fetch(`${API_URL}/tasks/projects/${projectId}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  }).then(res => res.json());
}

export async function fetchTasks(token, projectId) {
  return fetch(`${API_URL}/tasks/projects/${projectId}/tasks`, { headers: authHeaders(token) }).then(res => res.json());
}

export async function updateTask(token, taskId, payload) {
  return fetch(`${API_URL}/tasks/${taskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  }).then(res => res.json());
}

export async function fetchDashboard(token) {
  return fetch(`${API_URL}/dashboard`, { headers: authHeaders(token) }).then(res => res.json());
}

export async function inviteMember(token, projectId, payload) {
  return fetch(`${API_URL}/projects/${projectId}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  }).then(res => res.json());
}
