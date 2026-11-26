/**
 * Auth Manager: Handles user session, login, register, logout, and navbar sync
 */
const AuthManager = {
  currentUser: null,

  async init() {
    const token = ApiService.getToken();
    if (token) {
      try {
        const data = await ApiService.getMe();
        this.currentUser = data.user;
        this.userStats = data.stats;
      } catch (err) {
        console.warn('Session expired or invalid, logging out.');
        ApiService.setToken(null);
        this.currentUser = null;
      }
    }
    this.renderNavAuth();
    this.updateWishlistBadge();
  },

  isLoggedIn() {
    return Boolean(this.currentUser && ApiService.getToken());
  },

  async login(email, password) {
    const data = await ApiService.login({ email, password });
    ApiService.setToken(data.token);
    this.currentUser = data.user;
    this.renderNavAuth();
    this.updateWishlistBadge();
    Toast.show(`Welcome back, ${data.user.name}! 🔥`, 'success');
    return data.user;
  },

  async register(name, email, password) {
    const data = await ApiService.register({ name, email, password });
    ApiService.setToken(data.token);
    this.currentUser = data.user;
    this.renderNavAuth();
    this.updateWishlistBadge();
    Toast.show(`Welcome to SoleSwap, ${data.user.name}! 👟`, 'success');
    return data.user;
  },

  logout() {
    ApiService.setToken(null);
    this.currentUser = null;
    this.renderNavAuth();
    this.updateWishlistBadge();
    Toast.show('You have been logged out.', 'info');
    window.location.hash = '#home';
  },

  async updateWishlistBadge() {
    const badge = document.getElementById('wishlist-count-badge');
    if (!badge) return;

    if (!this.isLoggedIn()) {
      badge.style.display = 'none';
      return;
    }

    try {
      const data = await ApiService.getWishlist();
      const count = data.count || 0;
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    } catch {
      badge.style.display = 'none';
    }
  },

  renderNavAuth() {
    const navAuthContainer = document.getElementById('nav-auth-container');
    if (!navAuthContainer) return;

    if (this.isLoggedIn()) {
      navAuthContainer.innerHTML = `
        <div style="position: relative;">
          <button class="user-menu-btn" id="user-menu-dropdown-toggle">
            <img src="${this.currentUser.avatar}" alt="${this.currentUser.name}" class="user-menu-avatar" />
            <span style="font-family: var(--font-heading); font-weight: 700; font-size: 0.9rem; max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
              ${this.currentUser.name.split(' ')[0]}
            </span>
            <i class="fa-solid fa-chevron-down" style="font-size: 0.75rem; color: var(--text-muted);"></i>
          </button>
          
          <div id="user-dropdown-menu" style="display: none; position: absolute; right: 0; top: 120%; width: 200px; background: var(--bg-card); backdrop-filter: blur(16px); border: 1px solid var(--border-color); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); padding: 0.5rem; z-index: 100;">
            <a href="#profile" class="dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.8rem; font-size: 0.9rem; border-radius: var(--radius-sm);"><i class="fa-solid fa-user"></i> My Profile</a>
            <a href="#profile?tab=purchases" class="dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.8rem; font-size: 0.9rem; border-radius: var(--radius-sm);"><i class="fa-solid fa-bag-shopping"></i> My Purchases</a>
            <a href="#profile?tab=listings" class="dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.8rem; font-size: 0.9rem; border-radius: var(--radius-sm);"><i class="fa-solid fa-tags"></i> My Listings</a>
            <a href="#wishlist" class="dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.8rem; font-size: 0.9rem; border-radius: var(--radius-sm);"><i class="fa-solid fa-heart"></i> Wishlist</a>
            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 0.4rem 0;">
            <button onclick="AuthManager.logout()" class="dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.8rem; font-size: 0.9rem; border-radius: var(--radius-sm); color: var(--danger); width: 100%; text-align: left;"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</button>
          </div>
        </div>
      `;

      const toggle = document.getElementById('user-menu-dropdown-toggle');
      const menu = document.getElementById('user-dropdown-menu');
      if (toggle && menu) {
        toggle.addEventListener('click', (e) => {
          e.stopPropagation();
          menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
        });

        document.addEventListener('click', () => {
          menu.style.display = 'none';
        });
      }
    } else {
      navAuthContainer.innerHTML = `
        <a href="#login" class="btn btn-secondary btn-sm" style="border-radius: var(--radius-full);">
          <i class="fa-solid fa-user"></i> Login
        </a>
      `;
    }
  }
};

window.AuthManager = AuthManager;
