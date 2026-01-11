// API Configuration
const API_CONFIG = {
  auth: 'https://micro-auth-two.vercel.app/api',
  parking: 'https://micro-crud.vercel.app/api'
};

// Utility Functions
function getToken() {
  return localStorage.getItem('authToken');
}

function setToken(token) {
  localStorage.setItem('authToken', token);
}

function clearAuth() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
}

function redirectToLogin() {
  window.location.href = 'login.html';
}

// Auth Functions
async function login(username, password) {
  try {
    const response = await fetch(`${API_CONFIG.auth}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    
    const data = await response.json();
    setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  } catch (error) {
    throw error;
  }
}

async function register(username, email, full_name, phone, password) {
  try {
    const response = await fetch(`${API_CONFIG.auth}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, full_name, phone, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
}

// Parking Functions
async function apiRequest(url, options = {}) {
  const token = getToken();
  if (!token) {
    redirectToLogin();
    return;
  }
  
  const config = {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    }
  };
  
  const response = await fetch(url, config);
  if (!response.ok) {
    if (response.status === 401) {
      clearAuth();
      redirectToLogin();
    }
    const error = await response.json();
    throw new Error(error.error || 'API request failed');
  }
  
  return await response.json();
}

async function getVehicles() {
  return await apiRequest(`${API_CONFIG.parking}/vehicles`);
}

async function createVehicle(vehicleData) {
  return await apiRequest(`${API_CONFIG.parking}/vehicles`, {
    method: 'POST',
    body: JSON.stringify(vehicleData)
  });
}

async function updateVehicle(id, vehicleData) {
  return await apiRequest(`${API_CONFIG.parking}/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(vehicleData)
  });
}

async function deleteVehicle(id) {
  return await apiRequest(`${API_CONFIG.parking}/vehicles/${id}`, {
    method: 'DELETE'
  });
}

async function parkVehicle(id, parkingSpot) {
  return await apiRequest(`${API_CONFIG.parking}/vehicles/${id}/park`, {
    method: 'POST',
    body: JSON.stringify({ parking_spot: parkingSpot })
  });
}

async function unparkVehicle(id) {
  return await apiRequest(`${API_CONFIG.parking}/vehicles/${id}/unpark`, {
    method: 'POST'
  });
}

// Date utility
function formatDateTime(dateTimeString) {
  if (!dateTimeString) return 'N/A';
  const date = new Date(dateTimeString);
  return date.toLocaleString('id-ID');
}