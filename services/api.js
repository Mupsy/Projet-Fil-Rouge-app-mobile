import axios from 'axios';

// Modifiez cette URL selon votre backend
const API_BASE_URL = 'https://drone-backend.mupsy.dev/api';

class ApiService {
  constructor() {
    this.api = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' } });
  }

  setAuthToken(token) {
    if (token) this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    else delete this.api.defaults.headers.common['Authorization'];
  }

  async login(email, password) { return (await this.api.post('/auth/login', { email, password })).data; }
  async register(username, email, password) { return (await this.api.post('/auth/register', { username, email, password })).data; }
  async getProfile() { return (await this.api.get('/users/me')).data; }
  async updateProfile(data) { return (await this.api.put('/users/me', data)).data; }
  async getDrones() { return (await this.api.get('/drones')).data; }
  async selectDrone(droneId) { return (await this.api.post(`/drones/${droneId}/select`)).data; }
  async startSession(droneId) { return (await this.api.post('/sessions/start', { drone_id: droneId })).data; }
  async endSession(sessionId, data) { return (await this.api.post(`/sessions/${sessionId}/end`, data)).data; }
  async getStats() { return (await this.api.get('/stats/me')).data; }
  async getLeaderboard() { return (await this.api.get('/leaderboard')).data; }
}

export default new ApiService();