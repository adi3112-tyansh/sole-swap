/**
 * SoleSwap API Client
 * Wraps all backend REST endpoints with authentication and response handling
 */
const API_BASE = '/api';

class ApiService {
  static getToken() {
    return localStorage.getItem('soleswap_token');
  }

  static setToken(token) {
    if (token) {
      localStorage.setItem('soleswap_token', token);
    } else {
      localStorage.removeItem('soleswap_token');
    }
  }

  static getHeaders(isFormData = false) {
    const headers = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  static async request(endpoint, options = {}) {
    const isFormData = options.body instanceof FormData;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(isFormData),
        ...(options.headers || {})
      }
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  }

  // --- Auth APIs ---
  static register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  static login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  static getMe() {
    return this.request('/auth/me');
  }

  static updateProfile(profileData) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }

  // --- Sneakers APIs ---
  static getSneakers(params = {}) {
    const query = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        query.append(key, params[key]);
      }
    });
    return this.request(`/sneakers?${query.toString()}`);
  }

  static getSneakerById(id) {
    return this.request(`/sneakers/${id}`);
  }

  static createSneaker(formDataOrJson) {
    const isFormData = formDataOrJson instanceof FormData;
    return this.request('/sneakers', {
      method: 'POST',
      body: isFormData ? formDataOrJson : JSON.stringify(formDataOrJson)
    });
  }

  static updateSneaker(id, data) {
    return this.request(`/sneakers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  static deleteSneaker(id) {
    return this.request(`/sneakers/${id}`, {
      method: 'DELETE'
    });
  }

  static resellSneaker(id, data) {
    return this.request(`/sneakers/${id}/resell`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static addReview(sneakerId, data) {
    return this.request(`/sneakers/${sneakerId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // --- Orders APIs ---
  static createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  static getMyOrders() {
    return this.request('/orders/mine');
  }

  static getMySales() {
    return this.request('/orders/sales');
  }

  static getOrderById(id) {
    return this.request(`/orders/${id}`);
  }

  // --- Wishlist APIs ---
  static getWishlist() {
    return this.request('/wishlist');
  }

  static addToWishlist(sneakerId) {
    return this.request('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ sneaker_id: sneakerId })
    });
  }

  static removeFromWishlist(sneakerId) {
    return this.request(`/wishlist/${sneakerId}`, {
      method: 'DELETE'
    });
  }

  static checkWishlist(sneakerId) {
    return this.request(`/wishlist/check/${sneakerId}`);
  }
}

window.ApiService = ApiService;
