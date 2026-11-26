/**
 * SoleSwap Application Controller & SPA Router
 * Coordinates pages, product grids, Chart.js trends, checkout, and resell workflows
 */

const App = {
  currentChart: null,

  async init() {
    await AuthManager.init();
    CartManager.updateBadge();
    ThemeManager.init();

    // Listen to hash changes
    window.addEventListener('hashchange', () => this.handleRoute());
    
    // Initial route
    this.handleRoute();
  },

  handleRoute() {
    const hash = window.location.hash || '#home';
    const [route, queryStr] = hash.split('?');
    const params = new URLSearchParams(queryStr || '');

    // Highlight active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === route) {
        link.classList.add('active');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    switch (route) {
      case '#home':
      case '':
        this.renderHome();
        break;
      case '#shop':
        this.renderShop(params);
        break;
      case '#product':
        this.renderProduct(params.get('id'));
        break;
      case '#sell':
        this.renderSell();
        break;
      case '#resell':
        this.renderResell(params.get('id'));
        break;
      case '#cart':
        this.renderCart();
        break;
      case '#checkout':
        this.renderCheckout();
        break;
      case '#profile':
        this.renderProfile(params.get('tab') || 'purchases');
        break;
      case '#wishlist':
        this.renderWishlist();
        break;
      case '#login':
        this.renderAuth(false);
        break;
      case '#register':
        this.renderAuth(true);
        break;
      default:
        this.render404();
        break;
    }
  },

  // Helper formatters
  formatPrice(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  },

  // -------------------------------------------------------------
  // HOME PAGE VIEW
  // -------------------------------------------------------------
  async renderHome() {
    const container = document.getElementById('app-view');
    container.innerHTML = `
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-bg-glow"></div>
        <div class="container hero-grid">
          <div class="hero-content">
            <div class="hero-pill">
              <i class="fa-solid fa-shield-halved"></i> 100% VERIFIED AUTHENTIC SNEAKERS
            </div>
            <h1 class="hero-title">
              STREETWEAR MEETS <span class="text-gradient">RESALE.</span>
            </h1>
            <p class="hero-desc">
              India's premier peer-to-peer sneaker marketplace. Buy hyped deadstock pairs, sell your kicks, or flip previous pickups with instant one-click resale.
            </p>
            <div class="hero-cta">
              <a href="#shop" class="btn btn-primary">
                <i class="fa-solid fa-fire"></i> Explore The Drop
              </a>
              <a href="#sell" class="btn btn-secondary">
                <i class="fa-solid fa-tag"></i> Sell Your Sneaker
              </a>
            </div>
            <div class="hero-stats">
              <div class="stat-item">
                <div class="stat-val">100<span>%</span></div>
                <div class="stat-lbl">Authentic Guarantee</div>
              </div>
              <div class="stat-item">
                <div class="stat-val">2.5k<span>+</span></div>
                <div class="stat-lbl">Verified Traders</div>
              </div>
              <div class="stat-item">
                <div class="stat-val">₹0</div>
                <div class="stat-lbl">Authentication Fee</div>
              </div>
            </div>
          </div>

          <div class="hero-visual">
            <div class="sneaker-float-stage">
              <img 
                src="https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80" 
                alt="Air Jordan 1 Chicago Lost & Found" 
                class="hero-sneaker-img"
                id="hero-rotating-sneaker"
              />
              <div class="sneaker-reflection-ring"></div>

              <div class="hero-floating-tag hero-tag-top">
                <span class="badge badge-new">DEADSTOCK</span>
                <span>Air Jordan 1 Chicago</span>
              </div>
              <div class="hero-floating-tag hero-tag-bottom">
                <i class="fa-solid fa-arrow-trend-up text-accent"></i>
                <span>Last Sale: ₹28,500 (+67%)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Marquee Ticker -->
      <div class="marquee-wrapper">
        <div class="marquee-content">
          <div class="marquee-item">AIR JORDAN</div>
          <div class="marquee-item">TRAVIS SCOTT</div>
          <div class="marquee-item">YEEZY BOOST</div>
          <div class="marquee-item">NIKE DUNK LOW</div>
          <div class="marquee-item">NEW BALANCE 550</div>
          <div class="marquee-item">INSTANT RESELL FEATURE</div>
          <div class="marquee-item">ZERO FRAUD VERIFICATION</div>
          <div class="marquee-item">AIR JORDAN</div>
          <div class="marquee-item">TRAVIS SCOTT</div>
          <div class="marquee-item">YEEZY BOOST</div>
          <div class="marquee-item">NIKE DUNK LOW</div>
        </div>
      </div>

      <!-- Main Home Sections Container -->
      <div class="container" style="display: flex; flex-direction: column; gap: 4rem;">
        <!-- Trending Drops Section -->
        <section>
          <div class="section-header">
            <div>
              <h2 class="section-title">🔥 TRENDING DROPS</h2>
              <p class="section-subtitle">Most viewed and hyped silhouettes this week</p>
            </div>
            <a href="#shop?sort=popular" class="section-link">View All <i class="fa-solid fa-arrow-right"></i></a>
          </div>
          <div class="product-grid" id="home-trending-grid">
            ${this.renderSkeletons(4)}
          </div>
        </section>

        <!-- Value Propositions Grid -->
        <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
          <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(204,255,0,0.15); color: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; margin-bottom: 1.2rem;">
              <i class="fa-solid fa-circle-check"></i>
            </div>
            <h3 style="font-family: var(--font-heading); font-size: 1.2rem; margin-bottom: 0.5rem;">Legit-Check Guaranteed</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">Every sneaker listing undergoes multi-point photographic and serial verification before shipment.</p>
          </div>
          <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(0,240,255,0.15); color: var(--accent-secondary); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; margin-bottom: 1.2rem;">
              <i class="fa-solid fa-rotate"></i>
            </div>
            <h3 style="font-family: var(--font-heading); font-size: 1.2rem; margin-bottom: 0.5rem;">One-Click Resell</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">Flip sneakers directly from your purchase history. Relist with automated specs and track your profit margin.</p>
          </div>
          <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(245,158,11,0.15); color: var(--warning); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; margin-bottom: 1.2rem;">
              <i class="fa-solid fa-truck-fast"></i>
            </div>
            <h3 style="font-family: var(--font-heading); font-size: 1.2rem; margin-bottom: 0.5rem;">Expedited Delivery</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">Double-boxed protective packaging dispatched with real-time tracking across all Indian pin codes.</p>
          </div>
        </section>

        <!-- New Arrivals Section -->
        <section>
          <div class="section-header">
            <div>
              <h2 class="section-title">⚡ FRESH ARRIVALS</h2>
              <p class="section-subtitle">Newly listed pairs from verified collectors</p>
            </div>
            <a href="#shop?sort=newest" class="section-link">View All <i class="fa-solid fa-arrow-right"></i></a>
          </div>
          <div class="product-grid" id="home-newest-grid">
            ${this.renderSkeletons(4)}
          </div>
        </section>

        <!-- Steals Under 10k Section -->
        <section>
          <div class="section-header">
            <div>
              <h2 class="section-title">💰 UNDER ₹10,000 DEALS</h2>
              <p class="section-subtitle">Daily heat and classic rotations without breaking the bank</p>
            </div>
            <a href="#shop?max_price=10000" class="section-link">View All <i class="fa-solid fa-arrow-right"></i></a>
          </div>
          <div class="product-grid" id="home-under10k-grid">
            ${this.renderSkeletons(4)}
          </div>
        </section>
      </div>
    `;

    // Fetch dynamic feeds in parallel
    try {
      const [trendingData, newestData, under10kData] = await Promise.all([
        ApiService.getSneakers({ sort: 'popular', limit: 4 }),
        ApiService.getSneakers({ sort: 'newest', limit: 4 }),
        ApiService.getSneakers({ max_price: 10000, limit: 4 })
      ]);

      this.populateGrid('home-trending-grid', trendingData.sneakers);
      this.populateGrid('home-newest-grid', newestData.sneakers);
      this.populateGrid('home-under10k-grid', under10kData.sneakers);
    } catch (err) {
      console.error('Home feed error:', err);
    }
  },

  renderSkeletons(count = 4) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="product-card skeleton" style="height: 380px;"></div>
      `;
    }
    return html;
  },

  populateGrid(elementId, sneakers) {
    const el = document.getElementById(elementId);
    if (!el) return;

    if (!sneakers || sneakers.length === 0) {
      el.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1;">No sneakers found in this category.</p>`;
      return;
    }

    el.innerHTML = sneakers.map(s => this.createProductCardHtml(s)).join('');
  },

  createProductCardHtml(s) {
    let condClass = 'badge-new';
    if (s.condition === 'Like New') condClass = 'badge-likenew';
    if (s.condition === 'Used') condClass = 'badge-used';

    const origPriceDisplay = s.original_price && s.original_price !== s.price
      ? `<span class="card-orig-price">${this.formatPrice(s.original_price)}</span>`
      : '';

    return `
      <div class="product-card" onclick="window.location.hash='#product?id=${s.id}'">
        <div class="product-card-thumb">
          <div class="card-badges">
            <span class="badge ${condClass}">${s.condition}</span>
            <span class="badge" style="background: rgba(255,255,255,0.1); color: var(--text-primary);">UK ${s.size}</span>
          </div>

          <button class="btn-wishlist" onclick="event.stopPropagation(); App.toggleWishlist(${s.id}, this);" title="Save to Wishlist">
            <i class="fa-regular fa-heart"></i>
          </button>

          <img src="${s.primary_image}" alt="${s.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80'" />
        </div>

        <div class="product-card-body">
          <span class="card-brand">${s.brand} • ${s.category || 'Sneaker'}</span>
          <h3 class="card-title">${s.title}</h3>
          
          <div class="card-meta">
            <span>By ${s.seller_name || 'Verified Seller'}</span>
            <span><i class="fa-solid fa-star" style="color: var(--warning);"></i> ${s.avg_rating || '5.0'}</span>
          </div>

          <div class="card-footer">
            <div class="card-price-block">
              <span class="card-price">${this.formatPrice(s.price)}</span>
              ${origPriceDisplay}
            </div>
            <button class="card-cta-btn" onclick="event.stopPropagation(); CartManager.addItem(${JSON.stringify(s).replace(/"/g, '&quot;')});">
              + Cop
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async toggleWishlist(sneakerId, buttonEl) {
    if (!AuthManager.isLoggedIn()) {
      Toast.show('Please log in to save items to your wishlist.', 'info');
      window.location.hash = '#login';
      return;
    }

    try {
      const icon = buttonEl.querySelector('i');
      if (icon.classList.contains('fa-solid')) {
        await ApiService.removeFromWishlist(sneakerId);
        icon.className = 'fa-regular fa-heart';
        buttonEl.classList.remove('active');
        Toast.show('Removed from wishlist.', 'info');
      } else {
        await ApiService.addToWishlist(sneakerId);
        icon.className = 'fa-solid fa-heart';
        buttonEl.classList.add('active');
        Toast.show('Saved to wishlist!', 'success');
      }
      AuthManager.updateWishlistBadge();
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  },

  // -------------------------------------------------------------
  // SHOP / BROWSE VIEW
  // -------------------------------------------------------------
  async renderShop(queryParams) {
    const container = document.getElementById('app-view');
    const selectedBrand = queryParams.get('brand') || 'All';
    const selectedCondition = queryParams.get('condition') || 'All';
    const selectedCategory = queryParams.get('category') || 'All';
    const selectedSize = queryParams.get('size') || '';
    const selectedSort = queryParams.get('sort') || 'newest';
    const searchVal = queryParams.get('search') || '';
    const maxPriceVal = queryParams.get('max_price') || '100000';

    container.innerHTML = `
      <div class="container">
        <!-- Shop Header -->
        <div style="margin-bottom: 2rem;">
          <h1 class="font-display" style="font-size: 3.2rem; line-height: 1;">BROWSE ALL SNEAKERS</h1>
          <p style="color: var(--text-secondary); margin-top: 0.4rem;">Explore authentic grails, vintage retros, and daily silhouettes.</p>
        </div>

        <div class="shop-layout">
          <!-- Filter Sidebar -->
          <aside class="filter-sidebar">
            <div class="filter-header">
              <span class="filter-title"><i class="fa-solid fa-sliders"></i> Filters</span>
              <button class="btn-reset-filters" onclick="App.resetFilters()">Reset All</button>
            </div>

            <!-- Search -->
            <div class="filter-group">
              <label class="filter-label">Search Sneaker</label>
              <div class="search-input-wrap">
                <i class="fa-solid fa-magnifying-glass search-icon"></i>
                <input 
                  type="text" 
                  class="form-control" 
                  id="filter-search" 
                  placeholder="e.g. Jordan 1, Panda, Samba..." 
                  value="${searchVal}"
                />
              </div>
            </div>

            <!-- Brand Filter -->
            <div class="filter-group">
              <label class="filter-label">Brand</label>
              <div class="filter-pills" id="brand-pills-container">
                ${['All', 'Nike', 'Jordan', 'Adidas', 'Yeezy', 'New Balance', 'Puma'].map(b => `
                  <button 
                    class="filter-pill ${b.toLowerCase() === selectedBrand.toLowerCase() ? 'active' : ''}" 
                    onclick="App.updateShopFilter('brand', '${b}')">
                    ${b}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Size Filter -->
            <div class="filter-group">
              <label class="filter-label">Size (UK / US)</label>
              <div class="size-grid">
                ${['All', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'].map(sz => `
                  <button 
                    class="size-pill ${sz === selectedSize || (sz === 'All' && !selectedSize) ? 'active' : ''}" 
                    onclick="App.updateShopFilter('size', '${sz === 'All' ? '' : sz}')">
                    ${sz}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Condition Filter -->
            <div class="filter-group">
              <label class="filter-label">Condition</label>
              <div class="filter-pills">
                ${['All', 'New', 'Like New', 'Used'].map(c => `
                  <button 
                    class="filter-pill ${c.toLowerCase() === selectedCondition.toLowerCase() ? 'active' : ''}" 
                    onclick="App.updateShopFilter('condition', '${c}')">
                    ${c}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Category Filter -->
            <div class="filter-group">
              <label class="filter-label">Category</label>
              <select class="form-control" id="filter-category" onchange="App.updateShopFilter('category', this.value)">
                <option value="All" ${selectedCategory === 'All' ? 'selected' : ''}>All Categories</option>
                <option value="Basketball" ${selectedCategory === 'Basketball' ? 'selected' : ''}>Basketball</option>
                <option value="Lifestyle" ${selectedCategory === 'Lifestyle' ? 'selected' : ''}>Lifestyle</option>
                <option value="Running" ${selectedCategory === 'Running' ? 'selected' : ''}>Running</option>
                <option value="Skateboarding" ${selectedCategory === 'Skateboarding' ? 'selected' : ''}>Skateboarding</option>
                <option value="Limited" ${selectedCategory === 'Limited' ? 'selected' : ''}>Limited / Collabs</option>
              </select>
            </div>

            <!-- Price Range Filter -->
            <div class="filter-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label class="filter-label" style="margin-bottom: 0;">Max Price</label>
                <span id="price-slider-label" style="font-weight: 700; color: var(--accent); font-family: var(--font-heading);">
                  ${this.formatPrice(maxPriceVal)}
                </span>
              </div>
              <input 
                type="range" 
                min="4000" 
                max="100000" 
                step="2000" 
                value="${maxPriceVal}" 
                id="filter-price-slider" 
                style="width: 100%; accent-color: var(--accent);"
                oninput="document.getElementById('price-slider-label').innerText = App.formatPrice(this.value);"
                onchange="App.updateShopFilter('max_price', this.value);"
              />
            </div>
          </aside>

          <!-- Main Products Area -->
          <main>
            <!-- Controls Bar -->
            <div class="shop-controls">
              <div class="results-count" id="shop-results-count">Loading sneakers...</div>
              <div class="sort-select-wrap">
                <label for="shop-sort">Sort by:</label>
                <select id="shop-sort" class="sort-select" onchange="App.updateShopFilter('sort', this.value)">
                  <option value="newest" ${selectedSort === 'newest' ? 'selected' : ''}>Newest Drops</option>
                  <option value="price_asc" ${selectedSort === 'price_asc' ? 'selected' : ''}>Price: Low to High</option>
                  <option value="price_desc" ${selectedSort === 'price_desc' ? 'selected' : ''}>Price: High to Low</option>
                  <option value="popular" ${selectedSort === 'popular' ? 'selected' : ''}>Most Popular</option>
                </select>
              </div>
            </div>

            <!-- Product Grid -->
            <div class="product-grid" id="shop-product-grid">
              ${this.renderSkeletons(6)}
            </div>
          </main>
        </div>
      </div>
    `;

    // Attach search event with slight debounce
    let searchTimeout;
    const searchInput = document.getElementById('filter-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
          this.updateShopFilter('search', e.target.value.trim());
        }, 400);
      });
    }

    // Fetch filtered sneakers
    try {
      const apiParams = {
        sort: selectedSort,
        search: searchVal,
        brand: selectedBrand === 'All' ? '' : selectedBrand,
        condition: selectedCondition === 'All' ? '' : selectedCondition,
        category: selectedCategory === 'All' ? '' : selectedCategory,
        size: selectedSize,
        max_price: maxPriceVal
      };

      const data = await ApiService.getSneakers(apiParams);
      const resultsCountEl = document.getElementById('shop-results-count');
      if (resultsCountEl) {
        resultsCountEl.innerHTML = `Showing <span>${data.count}</span> authentic pairs`;
      }

      this.populateGrid('shop-product-grid', data.sneakers);
    } catch (err) {
      console.error('Shop fetch error:', err);
      const grid = document.getElementById('shop-product-grid');
      if (grid) grid.innerHTML = `<p class="text-danger">Failed to load sneakers. Please try again.</p>`;
    }
  },

  updateShopFilter(key, value) {
    const hash = window.location.hash || '#shop';
    const [, queryStr] = hash.split('?');
    const params = new URLSearchParams(queryStr || '');

    if (!value || value === 'All') {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    window.location.hash = `#shop?${params.toString()}`;
  },

  resetFilters() {
    window.location.hash = '#shop';
  },

  // -------------------------------------------------------------
  // PRODUCT DETAIL VIEW & CHART.JS PRICE TREND
  // -------------------------------------------------------------
  async renderProduct(sneakerId) {
    const container = document.getElementById('app-view');
    if (!sneakerId) {
      this.render404();
      return;
    }

    container.innerHTML = `
      <div class="container">
        <div style="margin-bottom: 1.5rem;">
          <a href="#shop" style="color: var(--text-muted); font-size: 0.9rem;">
            <i class="fa-solid fa-arrow-left"></i> Back to Shop
          </a>
        </div>
        <div id="product-detail-content">
          ${this.renderSkeletons(2)}
        </div>
      </div>
    `;

    try {
      const { sneaker, reviews, priceHistory } = await ApiService.getSneakerById(sneakerId);
      const isSold = sneaker.is_sold === 1;

      let condClass = 'badge-new';
      if (sneaker.condition === 'Like New') condClass = 'badge-likenew';
      if (sneaker.condition === 'Used') condClass = 'badge-used';

      const retailDiff = sneaker.original_price ? sneaker.price - sneaker.original_price : 0;
      const retailDiffPercent = sneaker.original_price ? ((retailDiff / sneaker.original_price) * 100).toFixed(1) : 0;
      const profitDisplay = retailDiff >= 0
        ? `<span class="profit-positive">+${this.formatPrice(retailDiff)} (+${retailDiffPercent}%)</span>`
        : `<span class="profit-negative">-${this.formatPrice(Math.abs(retailDiff))} (${retailDiffPercent}%)</span>`;

      const detailContent = document.getElementById('product-detail-content');
      detailContent.innerHTML = `
        <div class="detail-grid">
          <!-- Gallery Column -->
          <div class="detail-gallery">
            <div class="detail-main-img">
              <img 
                id="main-product-image" 
                src="${sneaker.primary_image}" 
                alt="${sneaker.title}"
                onerror="this.src='https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80'" 
              />
            </div>
            <div class="gallery-thumbs">
              ${(sneaker.images || [sneaker.primary_image]).map((img, idx) => `
                <img 
                  src="${img}" 
                  class="gallery-thumb ${idx === 0 ? 'active' : ''}" 
                  onclick="document.getElementById('main-product-image').src='${img}'; document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active')); this.classList.add('active');"
                  alt="Sneaker angle" 
                />
              `).join('')}
            </div>

            <!-- Price Trend Chart.js Box -->
            <div class="chart-box">
              <div class="chart-header">
                <span class="chart-title">
                  <i class="fa-solid fa-chart-line text-accent"></i> Market Price History
                </span>
                <span style="font-size: 0.8rem; color: var(--text-muted);">Verified Resale Trend</span>
              </div>
              <div style="height: 180px; position: relative;">
                <canvas id="priceTrendChart"></canvas>
              </div>
            </div>
          </div>

          <!-- Product Info Column -->
          <div class="detail-info">
            <div class="detail-brand-row">
              <span class="detail-brand">${sneaker.brand} • ${sneaker.category}</span>
              <div class="detail-badges">
                <span class="badge ${condClass}">${sneaker.condition}</span>
                ${isSold ? '<span class="badge badge-sold">SOLD OUT</span>' : '<span class="badge badge-new">IN STOCK</span>'}
              </div>
            </div>

            <h1 class="detail-title">${sneaker.title}</h1>

            <div style="display: flex; align-items: center; gap: 1rem; color: var(--text-muted); font-size: 0.9rem;">
              <span>Colorway: <strong style="color: var(--text-primary);">${sneaker.colorway || 'Standard'}</strong></span>
              <span>•</span>
              <span>Size: <strong style="color: var(--accent);">UK ${sneaker.size}</strong></span>
              <span>•</span>
              <span>Views: ${sneaker.views}</span>
            </div>

            <!-- Price Box -->
            <div class="detail-price-box">
              <div class="detail-price">${this.formatPrice(sneaker.price)}</div>
              <div class="detail-retail-info">
                Retail / Original: <span>${this.formatPrice(sneaker.original_price || sneaker.price)}</span>
                <br />
                Market Drift: ${profitDisplay}
              </div>
            </div>

            <!-- Authenticity Checklist -->
            <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; font-size: 0.88rem; display: flex; flex-direction: column; gap: 0.5rem;">
              <div style="display: flex; align-items: center; gap: 0.6rem; color: var(--accent);">
                <i class="fa-solid fa-circle-check"></i>
                <span style="color: var(--text-primary);">SoleSwap Verified Authentic Physical Inspection</span>
              </div>
              <div style="display: flex; align-items: center; gap: 0.6rem; color: var(--accent);">
                <i class="fa-solid fa-box"></i>
                <span style="color: var(--text-primary);">Double-Boxed Protective Shipping Included</span>
              </div>
              <div style="display: flex; align-items: center; gap: 0.6rem; color: var(--accent);">
                <i class="fa-solid fa-rotate-left"></i>
                <span style="color: var(--text-primary);">Instant Relist Available in "My Purchases"</span>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="detail-actions">
              ${isSold ? `
                <button class="btn btn-secondary btn-block" disabled style="opacity: 0.6; cursor: not-allowed;">
                  <i class="fa-solid fa-lock"></i> Pair Has Been Sold
                </button>
              ` : `
                <button class="btn btn-primary" style="flex: 2;" onclick="App.buyNow(${JSON.stringify(sneaker).replace(/"/g, '&quot;')})">
                  <i class="fa-solid fa-bolt"></i> Buy Now
                </button>
                <button class="btn btn-secondary" style="flex: 2;" onclick="CartManager.addItem(${JSON.stringify(sneaker).replace(/"/g, '&quot;')})">
                  <i class="fa-solid fa-cart-plus"></i> Add to Cart
                </button>
                <button class="btn btn-secondary" style="width: 52px; padding: 0;" onclick="App.toggleWishlist(${sneaker.id}, this)">
                  <i class="fa-regular fa-heart"></i>
                </button>
              `}
            </div>

            <!-- Seller Card -->
            <div class="seller-box">
              <div class="seller-meta">
                <img src="${sneaker.seller_avatar}" alt="${sneaker.seller_name}" class="seller-avatar" />
                <div>
                  <div class="seller-name">${sneaker.seller_name}</div>
                  <div class="seller-tag">${sneaker.seller_bio || 'Verified Seller'}</div>
                </div>
              </div>
              <div style="text-align: right;">
                <div style="font-weight: 700; color: var(--accent);"><i class="fa-solid fa-star"></i> ${sneaker.avg_rating || '5.0'}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${sneaker.seller_total_listings || 1} Total Listings</div>
              </div>
            </div>

            <!-- Description -->
            <div style="margin-top: 0.5rem;">
              <h3 style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 0.5rem;">Seller Notes & Condition</h3>
              <p style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.6;">${sneaker.description || 'Authentic sneaker in pristine condition.'}</p>
            </div>

            <!-- Reviews Section -->
            <div style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                <h3 style="font-family: var(--font-heading); font-size: 1.2rem;">
                  Reviews (${reviews.length})
                </h3>
                <button class="btn btn-outline-accent btn-sm" onclick="App.openReviewModal(${sneaker.id})">
                  <i class="fa-solid fa-pen"></i> Add Review
                </button>
              </div>

              <div style="display: flex; flex-direction: column; gap: 1rem;">
                ${reviews.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.9rem;">No reviews yet for this listing. Be the first to share your thoughts!</p>' : reviews.map(r => `
                  <div style="background: var(--bg-secondary); border-radius: var(--radius-md); padding: 1rem; border: 1px solid var(--border-color);">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem;">
                      <div style="display: flex; align-items: center; gap: 0.6rem;">
                        <img src="${r.reviewer_avatar}" style="width: 26px; height: 26px; border-radius: 50%;" />
                        <strong style="font-size: 0.9rem;">${r.reviewer_name}</strong>
                      </div>
                      <div style="color: var(--warning); font-size: 0.85rem;">
                        ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
                      </div>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.88rem;">${r.comment || 'Verified purchase review.'}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      // Render Price History Chart via Chart.js
      this.initPriceChart(priceHistory);
    } catch (err) {
      console.error('Render product error:', err);
      container.innerHTML = `<div class="container"><p class="text-danger">Error loading product.</p></div>`;
    }
  },

  initPriceChart(history) {
    const canvas = document.getElementById('priceTrendChart');
    if (!canvas || !window.Chart) return;

    if (this.currentChart) {
      this.currentChart.destroy();
    }

    const labels = history.map(h => h.record_date);
    const data = history.map(h => h.price);

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 180);
    gradient.addColorStop(0, 'rgba(204, 255, 0, 0.4)');
    gradient.addColorStop(1, 'rgba(204, 255, 0, 0.0)');

    this.currentChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Market Price (₹)',
          data: data,
          borderColor: '#ccff00',
          backgroundColor: gradient,
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#ccff00',
          pointBorderColor: '#0a0b0e',
          pointHoverRadius: 6,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => ' ₹' + Number(context.raw).toLocaleString('en-IN')
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#64748b', font: { size: 11 } }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#64748b',
              font: { size: 11 },
              callback: (val) => '₹' + (val / 1000) + 'k'
            }
          }
        }
      }
    });
  },

  buyNow(sneaker) {
    CartManager.clearCart();
    CartManager.addItem(sneaker);
    window.location.hash = '#checkout';
  },

  openReviewModal(sneakerId) {
    if (!AuthManager.isLoggedIn()) {
      Toast.show('Please log in to submit a review.', 'info');
      window.location.hash = '#login';
      return;
    }

    const modal = document.createElement('div');
    modal.className = 'modal-overlay active';
    modal.id = 'review-modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="font-heading" style="font-size: 1.3rem;">Write A Review</h3>
          <button class="modal-close-btn" onclick="document.getElementById('review-modal').remove()">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form onsubmit="App.handleReviewSubmit(event, ${sneakerId})">
          <div style="margin-bottom: 1.2rem;">
            <label class="filter-label">Rating</label>
            <select class="form-control" id="review-rating" required>
              <option value="5">⭐⭐⭐⭐⭐ (5 / 5 - Exceptional)</option>
              <option value="4">⭐⭐⭐⭐ (4 / 5 - Great)</option>
              <option value="3">⭐⭐⭐ (3 / 5 - Average)</option>
              <option value="2">⭐⭐ (2 / 5 - Fair)</option>
              <option value="1">⭐ (1 / 5 - Disappointing)</option>
            </select>
          </div>
          <div style="margin-bottom: 1.5rem;">
            <label class="filter-label">Comments</label>
            <textarea class="form-control" id="review-comment" rows="4" placeholder="Share condition accuracy, packaging, or fitment..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Submit Review</button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  },

  async handleReviewSubmit(e, sneakerId) {
    e.preventDefault();
    const rating = document.getElementById('review-rating').value;
    const comment = document.getElementById('review-comment').value;

    try {
      await ApiService.addReview(sneakerId, { rating, comment });
      Toast.show('Review submitted successfully!', 'success');
      document.getElementById('review-modal').remove();
      this.renderProduct(sneakerId);
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  },

  // -------------------------------------------------------------
  // SELL SNEAKER VIEW
  // -------------------------------------------------------------
  renderSell() {
    const container = document.getElementById('app-view');

    if (!AuthManager.isLoggedIn()) {
      container.innerHTML = `
        <div class="container" style="max-width: 600px; text-align: center; padding: 4rem 1.5rem;">
          <div style="width: 72px; height: 72px; border-radius: 50%; background: rgba(204,255,0,0.15); color: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto 1.5rem;">
            <i class="fa-solid fa-lock"></i>
          </div>
          <h2 class="font-heading" style="font-size: 2rem; margin-bottom: 0.8rem;">Seller Account Required</h2>
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">Log in or create a free SoleSwap trader profile to list your sneakers with zero listing fees.</p>
          <a href="#login" class="btn btn-primary">Login to Continue</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="container" style="max-width: 820px;">
        <div style="margin-bottom: 2rem; text-align: center;">
          <span class="badge badge-new" style="margin-bottom: 0.6rem;">ZERO LISTING FEE</span>
          <h1 class="font-display" style="font-size: 3.2rem; line-height: 1;">SELL YOUR SNEAKER</h1>
          <p style="color: var(--text-secondary); margin-top: 0.4rem;">List your pair in under 2 minutes. Thousands of buyers are waiting.</p>
        </div>

        <div style="background: var(--bg-card); backdrop-filter: blur(12px); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2.5rem; box-shadow: var(--shadow-lg);">
          <form id="sell-sneaker-form" onsubmit="App.handleSellSubmit(event)">
            <!-- Title -->
            <div style="margin-bottom: 1.5rem;">
              <label class="filter-label">Sneaker Title / Name *</label>
              <input type="text" class="form-control" name="title" placeholder="e.g. Air Jordan 4 Retro 'Military Black'" required />
            </div>

            <!-- Brand, Model, Category -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
              <div>
                <label class="filter-label">Brand *</label>
                <select class="form-control" name="brand" required>
                  <option value="Nike">Nike</option>
                  <option value="Jordan">Jordan</option>
                  <option value="Adidas">Adidas</option>
                  <option value="Yeezy">Yeezy</option>
                  <option value="New Balance">New Balance</option>
                  <option value="Puma">Puma</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label class="filter-label">Model</label>
                <input type="text" class="form-control" name="model" placeholder="e.g. Jordan 4" />
              </div>
              <div>
                <label class="filter-label">Category</label>
                <select class="form-control" name="category">
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Running">Running</option>
                  <option value="Skateboarding">Skateboarding</option>
                  <option value="Limited">Limited / Grail</option>
                </select>
              </div>
            </div>

            <!-- Size, Condition, Colorway -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
              <div>
                <label class="filter-label">Size (UK / US) *</label>
                <input type="number" step="0.5" class="form-control" name="size" placeholder="9.5" required />
              </div>
              <div>
                <label class="filter-label">Condition *</label>
                <select class="form-control" name="condition" required>
                  <option value="New">Brand New (Deadstock with Box)</option>
                  <option value="Like New">Like New (Worn 1-2 times)</option>
                  <option value="Used">Used (Good Condition)</option>
                </select>
              </div>
              <div>
                <label class="filter-label">Colorway</label>
                <input type="text" class="form-control" name="colorway" placeholder="e.g. Black/White" />
              </div>
            </div>

            <!-- Price & Margin Calculation -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; margin-bottom: 1.5rem;">
              <div>
                <label class="filter-label">Your Listing Price (₹) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  name="price" 
                  id="sell-price-input" 
                  placeholder="24999" 
                  required 
                  oninput="App.calculateSellMargin()" 
                />
              </div>
              <div>
                <label class="filter-label">Original Purchase / Retail Price (₹)</label>
                <input 
                  type="number" 
                  class="form-control" 
                  name="original_price" 
                  id="sell-orig-price-input" 
                  placeholder="17995" 
                  oninput="App.calculateSellMargin()" 
                />
              </div>
            </div>

            <!-- Live Margin Display Box -->
            <div id="sell-margin-preview" style="display: none; background: var(--bg-secondary); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.5rem; border: 1px solid var(--border-color); align-items: center; justify-content: space-between;">
              <span style="font-size: 0.9rem; color: var(--text-secondary);">Estimated Resale Margin:</span>
              <strong id="sell-margin-text" style="font-family: var(--font-heading); font-size: 1.1rem;"></strong>
            </div>

            <!-- Image URL with Preview -->
            <div style="margin-bottom: 1.5rem;">
              <label class="filter-label">Primary Image URL (Unsplash or direct image link)</label>
              <input 
                type="url" 
                class="form-control" 
                name="imageUrl" 
                id="sell-image-url" 
                placeholder="https://images.unsplash.com/..." 
                oninput="App.previewSellImage(this.value)"
              />
              <p style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.3rem;">
                Tip: Paste any sneaker image URL, or leave blank to use an authentic default placeholder.
              </p>
              <div id="sell-img-preview-box" style="margin-top: 0.8rem; display: none; width: 140px; height: 110px; background: var(--bg-secondary); border-radius: var(--radius-md); padding: 0.5rem; border: 1px solid var(--accent);">
                <img id="sell-img-preview" src="" style="width: 100%; height: 100%; object-fit: contain;" />
              </div>
            </div>

            <!-- Description -->
            <div style="margin-bottom: 2rem;">
              <label class="filter-label">Description & Box Condition</label>
              <textarea class="form-control" name="description" rows="3" placeholder="Mention if box, extra laces, receipt, or hangtags are included..."></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="sell-submit-btn">
              <i class="fa-solid fa-plus"></i> Publish Sneaker Listing
            </button>
          </form>
        </div>
      </div>
    `;
  },

  calculateSellMargin() {
    const price = parseFloat(document.getElementById('sell-price-input').value);
    const orig = parseFloat(document.getElementById('sell-orig-price-input').value);
    const previewBox = document.getElementById('sell-margin-preview');
    const marginText = document.getElementById('sell-margin-text');

    if (!price || !orig) {
      previewBox.style.display = 'none';
      return;
    }

    const diff = price - orig;
    const percent = ((diff / orig) * 100).toFixed(1);
    previewBox.style.display = 'flex';

    if (diff >= 0) {
      marginText.innerHTML = `<span style="color: var(--accent);">+${this.formatPrice(diff)} (+${percent}% Profit) 🔥</span>`;
    } else {
      marginText.innerHTML = `<span style="color: var(--danger);">-${this.formatPrice(Math.abs(diff))} (${percent}% Under Retail)</span>`;
    }
  },

  previewSellImage(url) {
    const box = document.getElementById('sell-img-preview-box');
    const img = document.getElementById('sell-img-preview');
    if (url && url.startsWith('http')) {
      img.src = url;
      box.style.display = 'block';
    } else {
      box.style.display = 'none';
    }
  },

  async handleSellSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('sell-submit-btn');

    const formData = new FormData(form);
    const payload = {
      title: formData.get('title'),
      brand: formData.get('brand'),
      model: formData.get('model'),
      category: formData.get('category'),
      size: formData.get('size'),
      condition: formData.get('condition'),
      colorway: formData.get('colorway'),
      price: formData.get('price'),
      original_price: formData.get('original_price'),
      imageUrl: formData.get('imageUrl') || 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80',
      description: formData.get('description')
    };

    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Publishing...`;

    try {
      const data = await ApiService.createSneaker(payload);
      Toast.show('Sneaker listed successfully! 🎉', 'success');
      window.location.hash = `#product?id=${data.sneaker.id}`;
    } catch (err) {
      Toast.show(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-plus"></i> Publish Sneaker Listing`;
    }
  },

  // -------------------------------------------------------------
  // RESALE FEATURE VIEW
  // -------------------------------------------------------------
  async renderResell(orderIdOrSneakerId) {
    const container = document.getElementById('app-view');

    if (!AuthManager.isLoggedIn()) {
      window.location.hash = '#login';
      return;
    }

    container.innerHTML = `
      <div class="container" style="max-width: 780px;">
        <div id="resell-content">
          ${this.renderSkeletons(1)}
        </div>
      </div>
    `;

    try {
      const ordersData = await ApiService.getMyOrders();
      const order = ordersData.orders.find(o => String(o.id) === String(orderIdOrSneakerId) || String(o.sneaker_id) === String(orderIdOrSneakerId));

      if (!order) {
        container.innerHTML = `
          <div class="container" style="text-align: center; padding: 4rem 1.5rem;">
            <p class="text-danger">Order not found or ineligible for resale.</p>
            <a href="#profile?tab=purchases" class="btn btn-secondary" style="margin-top: 1rem;">Back to Purchases</a>
          </div>
        `;
        return;
      }

      const originalPaid = order.price;
      const suggestedPrice = Math.round(originalPaid * 1.15); // Suggest 15% profit

      document.getElementById('resell-content').innerHTML = `
        <div class="resell-hero-card">
          <span class="badge badge-resell" style="margin-bottom: 0.8rem;">SOLESWAP RESALE ENGINE</span>
          <h1 class="font-display" style="font-size: 2.8rem; line-height: 1;">RESELL THIS PAIR</h1>
          <p style="color: var(--text-secondary); margin-top: 0.4rem;">
            You purchased this verified authentic pair. Set your asking price to relist it on the open marketplace!
          </p>

          <!-- Original vs Resale Comparison Box -->
          <div class="resell-comparison">
            <div class="resell-stat">
              <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Original Price Paid</span>
              <span class="resell-stat-val">${this.formatPrice(originalPaid)}</span>
            </div>
            <div style="font-size: 1.5rem; color: var(--accent);">➔</div>
            <div class="resell-stat">
              <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Your Resale Price</span>
              <span class="resell-stat-val" id="resale-target-val">${this.formatPrice(suggestedPrice)}</span>
            </div>
            <div style="font-size: 1.5rem; color: var(--border-color);">=</div>
            <div class="resell-stat">
              <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Projected Profit</span>
              <span class="resell-stat-val profit-positive" id="resale-profit-val">+${this.formatPrice(suggestedPrice - originalPaid)} (+15.0%)</span>
            </div>
          </div>

          <form onsubmit="App.handleResellSubmit(event, ${order.id}, ${originalPaid})">
            <!-- Sneaker Details Preview -->
            <div style="display: flex; gap: 1.2rem; align-items: center; background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 1.5rem;">
              <img src="${order.primary_image}" style="width: 80px; height: 60px; object-fit: contain;" />
              <div>
                <strong style="font-size: 1.05rem;">${order.title}</strong>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Brand: ${order.brand} • UK Size: ${order.size}</div>
              </div>
            </div>

            <!-- Set Resale Price Input -->
            <div style="margin-bottom: 1.5rem;">
              <label class="filter-label">Set Your Resale Asking Price (₹) *</label>
              <input 
                type="number" 
                class="form-control" 
                id="resale-price-input" 
                value="${suggestedPrice}" 
                required 
                oninput="App.updateResellCalculations(${originalPaid}, this.value)"
              />
            </div>

            <!-- Updated Condition -->
            <div style="margin-bottom: 1.5rem;">
              <label class="filter-label">Current Condition</label>
              <select class="form-control" id="resale-condition">
                <option value="Like New" selected>Like New (Kept in box)</option>
                <option value="New">New (Deadstock un-worn)</option>
                <option value="Used">Used (Gently worn)</option>
              </select>
            </div>

            <!-- Resell Note -->
            <div style="margin-bottom: 2rem;">
              <label class="filter-label">Resale Description / Notes</label>
              <textarea class="form-control" id="resale-notes" rows="2" placeholder="e.g. Purchased from SoleSwap, pristine condition, extra laces included."></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="btn-submit-resell">
              <i class="fa-solid fa-bolt"></i> List on SoleSwap Resale Market
            </button>
          </form>
        </div>
      `;
    } catch (err) {
      console.error('Resell view error:', err);
      container.innerHTML = `<div class="container"><p class="text-danger">Error loading resale item.</p></div>`;
    }
  },

  updateResellCalculations(originalPaid, newPrice) {
    const val = parseFloat(newPrice) || 0;
    const diff = val - originalPaid;
    const percent = originalPaid > 0 ? ((diff / originalPaid) * 100).toFixed(1) : 0;

    const targetEl = document.getElementById('resale-target-val');
    const profitEl = document.getElementById('resale-profit-val');

    if (targetEl) targetEl.innerText = this.formatPrice(val);
    if (profitEl) {
      if (diff >= 0) {
        profitEl.className = 'resell-stat-val profit-positive';
        profitEl.innerText = `+${this.formatPrice(diff)} (+${percent}%)`;
      } else {
        profitEl.className = 'resell-stat-val profit-negative';
        profitEl.innerText = `-${this.formatPrice(Math.abs(diff))} (${percent}%)`;
      }
    }
  },

  async handleResellSubmit(e, orderId, originalPaid) {
    e.preventDefault();
    const resalePrice = document.getElementById('resale-price-input').value;
    const condition = document.getElementById('resale-condition').value;
    const description = document.getElementById('resale-notes').value;
    const btn = document.getElementById('btn-submit-resell');

    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Relisting pair...`;

    try {
      const result = await ApiService.resellSneaker(orderId, {
        resale_price: resalePrice,
        condition,
        description
      });

      Toast.show(`Relisted! Profit projection: ${result.profitPercentage} 🔥`, 'success');
      window.location.hash = `#product?id=${result.resaleListingId}`;
    } catch (err) {
      Toast.show(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-bolt"></i> List on SoleSwap Resale Market`;
    }
  },

  // -------------------------------------------------------------
  // CART VIEW
  // -------------------------------------------------------------
  renderCart() {
    const container = document.getElementById('app-view');
    const items = CartManager.getItems();

    if (items.length === 0) {
      container.innerHTML = `
        <div class="container" style="max-width: 600px; text-align: center; padding: 4rem 1.5rem;">
          <div style="width: 80px; height: 80px; border-radius: 50%; background: var(--bg-card); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; color: var(--text-muted); margin: 0 auto 1.5rem;">
            <i class="fa-solid fa-cart-shopping"></i>
          </div>
          <h2 class="font-heading" style="font-size: 2.2rem; margin-bottom: 0.8rem;">Your Bag Is Empty</h2>
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">Looks like you haven't added any kicks to your rotation yet.</p>
          <a href="#shop" class="btn btn-primary">Start Exploring Sneakers</a>
        </div>
      `;
      return;
    }

    const subtotal = CartManager.getSubtotal();
    const shipping = CartManager.getShippingFee();
    const total = CartManager.getTotal();

    container.innerHTML = `
      <div class="container">
        <h1 class="font-display" style="font-size: 3.2rem; line-height: 1; margin-bottom: 2rem;">YOUR SNEAKER BAG (${items.length})</h1>

        <div class="cart-layout">
          <!-- Items List -->
          <div class="cart-items-list">
            ${items.map(item => `
              <div class="cart-item">
                <img src="${item.primary_image}" alt="${item.title}" class="cart-item-img" />
                <div>
                  <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--accent); font-weight: 700;">${item.brand}</span>
                  <h3 style="font-family: var(--font-heading); font-size: 1.1rem; margin: 0.1rem 0 0.3rem;">${item.title}</h3>
                  <div style="font-size: 0.85rem; color: var(--text-muted);">UK Size: <strong>${item.size}</strong> • Condition: <strong>${item.condition}</strong></div>
                  <div style="font-family: var(--font-heading); font-size: 1.15rem; font-weight: 700; color: var(--text-primary); margin-top: 0.4rem;">
                    ${this.formatPrice(item.price)}
                  </div>
                </div>
                <button onclick="CartManager.removeItem(${item.id}); App.renderCart();" style="color: var(--danger); font-size: 1.1rem; padding: 0.5rem; cursor: pointer;" title="Remove from bag">
                  <i class="fa-regular fa-trash-can"></i>
                </button>
              </div>
            `).join('')}
          </div>

          <!-- Order Summary Box -->
          <div class="order-summary-box">
            <h2 class="font-heading" style="font-size: 1.4rem; margin-bottom: 1.2rem;">Order Summary</h2>
            <div class="summary-row">
              <span>Subtotal</span>
              <span>${this.formatPrice(subtotal)}</span>
            </div>
            <div class="summary-row">
              <span>Authenticity Inspection</span>
              <span class="text-accent" style="font-weight: 700;">FREE (₹0)</span>
            </div>
            <div class="summary-row">
              <span>Estimated Shipping</span>
              <span>${shipping === 0 ? '<strong class="text-accent">FREE</strong>' : this.formatPrice(shipping)}</span>
            </div>
            ${shipping > 0 ? '<p style="font-size: 0.78rem; color: var(--text-muted); margin-top: -0.2rem;">Orders above ₹10,000 qualify for free insured shipping.</p>' : ''}
            
            <div class="summary-row total">
              <span>Total</span>
              <span class="text-accent">${this.formatPrice(total)}</span>
            </div>

            <a href="#checkout" class="btn btn-primary btn-block" style="margin-top: 1.5rem;">
              <i class="fa-solid fa-lock"></i> Proceed to Checkout
            </a>
          </div>
        </div>
      </div>
    `;
  },

  // -------------------------------------------------------------
  // CHECKOUT VIEW & SIMULATED PAYMENTS
  // -------------------------------------------------------------
  renderCheckout() {
    const container = document.getElementById('app-view');
    const items = CartManager.getItems();

    if (items.length === 0) {
      window.location.hash = '#cart';
      return;
    }

    if (!AuthManager.isLoggedIn()) {
      container.innerHTML = `
        <div class="container" style="max-width: 600px; text-align: center; padding: 4rem 1.5rem;">
          <h2 class="font-heading" style="font-size: 2rem; margin-bottom: 1rem;">Sign in to Complete Checkout</h2>
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">Please log in so your verified sneaker order can be bound to your account and eligible for one-click resale.</p>
          <a href="#login" class="btn btn-primary">Login to Checkout</a>
        </div>
      `;
      return;
    }

    const sneaker = items[0]; // Active pair being purchased
    const shipping = CartManager.getShippingFee();
    const total = sneaker.price + shipping;

    container.innerHTML = `
      <div class="container" style="max-width: 980px;">
        <h1 class="font-display" style="font-size: 3rem; line-height: 1; margin-bottom: 2rem;">SECURE CHECKOUT</h1>

        <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 2.5rem;">
          <!-- Left: Shipping & Payment Form -->
          <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2rem;">
            <form id="checkout-form" onsubmit="App.handleCheckoutSubmit(event, ${sneaker.id})">
              <h2 class="font-heading" style="font-size: 1.25rem; margin-bottom: 1rem;">1. Delivery Address</h2>
              
              <div style="margin-bottom: 1rem;">
                <label class="filter-label">Full Name *</label>
                <input type="text" class="form-control" name="shipping_name" value="${AuthManager.currentUser.name}" required />
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                <div>
                  <label class="filter-label">Mobile Number *</label>
                  <input type="tel" class="form-control" name="shipping_phone" placeholder="+91 98765 43210" required />
                </div>
                <div>
                  <label class="filter-label">PIN Code *</label>
                  <input type="text" class="form-control" name="shipping_pincode" placeholder="560001" required />
                </div>
              </div>

              <div style="margin-bottom: 1rem;">
                <label class="filter-label">Street Address *</label>
                <input type="text" class="form-control" name="shipping_address" placeholder="Flat / House No., Landmark, Area" required />
              </div>

              <div style="margin-bottom: 1.8rem;">
                <label class="filter-label">City & State *</label>
                <input type="text" class="form-control" name="shipping_city" placeholder="Bengaluru, Karnataka" required />
              </div>

              <!-- Payment Section -->
              <h2 class="font-heading" style="font-size: 1.25rem; margin-bottom: 0.5rem;">2. Payment Method</h2>
              <div class="payment-tabs">
                <div class="payment-tab active" onclick="App.selectPayment('UPI', this)">
                  <i class="fa-solid fa-qrcode"></i> UPI / QR
                </div>
                <div class="payment-tab" onclick="App.selectPayment('Card', this)">
                  <i class="fa-regular fa-credit-card"></i> Card
                </div>
                <div class="payment-tab" onclick="App.selectPayment('COD', this)">
                  <i class="fa-solid fa-hand-holding-dollar"></i> COD
                </div>
              </div>
              <input type="hidden" name="payment_method" id="selected-payment-method" value="UPI" />

              <div id="payment-details-box" style="background: var(--bg-secondary); border-radius: var(--radius-md); padding: 1.2rem; border: 1px solid var(--border-color); margin-bottom: 2rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                  <div style="width: 50px; height: 50px; background: #fff; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: #000;">
                    <i class="fa-solid fa-qrcode"></i>
                  </div>
                  <div>
                    <strong>Instant UPI Transfer</strong>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">Google Pay, PhonePe, Paytm, or BHIM. Zero convenience fee.</div>
                  </div>
                </div>
              </div>

              <button type="submit" class="btn btn-primary btn-block" id="btn-place-order">
                <i class="fa-solid fa-shield-check"></i> Pay ${this.formatPrice(total)} & Confirm Order
              </button>
            </form>
          </div>

          <!-- Right: Sneaker Order Summary -->
          <div>
            <div class="order-summary-box">
              <h2 class="font-heading" style="font-size: 1.25rem; margin-bottom: 1.2rem;">Item in Order</h2>
              <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1.5rem;">
                <img src="${sneaker.primary_image}" style="width: 90px; height: 75px; object-fit: contain; background: var(--bg-secondary); border-radius: var(--radius-md); padding: 0.3rem;" />
                <div>
                  <span style="font-size: 0.75rem; color: var(--accent); font-weight: 700; text-transform: uppercase;">${sneaker.brand}</span>
                  <div style="font-weight: 700; font-size: 0.95rem; line-height: 1.2;">${sneaker.title}</div>
                  <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem;">UK Size: ${sneaker.size} • ${sneaker.condition}</div>
                </div>
              </div>

              <div class="summary-row">
                <span>Pair Price</span>
                <span>${this.formatPrice(sneaker.price)}</span>
              </div>
              <div class="summary-row">
                <span>Authentication & Verification</span>
                <span class="text-accent">FREE</span>
              </div>
              <div class="summary-row">
                <span>Insured Shipping</span>
                <span>${shipping === 0 ? 'FREE' : this.formatPrice(shipping)}</span>
              </div>
              <div class="summary-row total">
                <span>Grand Total</span>
                <span class="text-accent">${this.formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  selectPayment(method, tabEl) {
    document.querySelectorAll('.payment-tab').forEach(t => t.classList.remove('active'));
    tabEl.classList.add('active');
    document.getElementById('selected-payment-method').value = method;

    const box = document.getElementById('payment-details-box');
    if (method === 'UPI') {
      box.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="width: 50px; height: 50px; background: #fff; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: #000;">
            <i class="fa-solid fa-qrcode"></i>
          </div>
          <div>
            <strong>Instant UPI Transfer</strong>
            <div style="font-size: 0.8rem; color: var(--text-muted);">GPay, PhonePe, Paytm, or BHIM. Zero convenience fee.</div>
          </div>
        </div>
      `;
    } else if (method === 'Card') {
      box.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 0.8rem;">
          <input type="text" class="form-control" placeholder="Card Number (4532 •••• •••• 8841)" />
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem;">
            <input type="text" class="form-control" placeholder="MM/YY" />
            <input type="password" maxlength="4" class="form-control" placeholder="CVV" />
          </div>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div>
          <strong>Cash on Delivery (COD)</strong>
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.3rem;">Pay in cash or UPI to the courier upon doorstep delivery and physical unboxing verification.</div>
        </div>
      `;
    }
  },

  async handleCheckoutSubmit(e, sneakerId) {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('btn-place-order');

    const payload = {
      sneaker_id: sneakerId,
      shipping_name: form.shipping_name.value,
      shipping_phone: form.shipping_phone.value,
      shipping_address: form.shipping_address.value,
      shipping_city: form.shipping_city.value,
      shipping_pincode: form.shipping_pincode.value,
      payment_method: form.payment_method.value
    };

    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processing Secure Payment...`;

    try {
      const result = await ApiService.createOrder(payload);
      CartManager.clearCart();

      // Show Order Confirmation Modal
      const modal = document.createElement('div');
      modal.className = 'modal-overlay active';
      modal.innerHTML = `
        <div class="modal-content" style="text-align: center; max-width: 500px;">
          <div style="width: 72px; height: 72px; border-radius: 50%; background: rgba(204,255,0,0.15); color: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; margin: 0 auto 1.2rem;">
            <i class="fa-solid fa-check"></i>
          </div>
          <span class="badge badge-new" style="margin-bottom: 0.6rem;">PAYMENT CONFIRMED</span>
          <h2 class="font-heading" style="font-size: 1.8rem; margin-bottom: 0.5rem;">COP CONFIRMED!</h2>
          <p style="color: var(--text-secondary); font-size: 0.92rem; margin-bottom: 1.5rem;">
            Order <strong>${result.order.order_number}</strong> has been placed. Your pair is being routed for physical authentication.
          </p>
          <div style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 1.5rem; text-align: left;">
            <div style="font-weight: 700;">${result.order.title}</div>
            <div style="font-size: 0.85rem; color: var(--text-muted);">Amount Paid: ${App.formatPrice(result.order.total_amount)} (${result.order.payment_method})</div>
          </div>
          <div style="display: flex; gap: 0.8rem;">
            <a href="#profile?tab=purchases" class="btn btn-primary" style="flex: 1;" onclick="this.closest('.modal-overlay').remove()">
              View in My Purchases
            </a>
            <a href="#shop" class="btn btn-secondary" style="flex: 1;" onclick="this.closest('.modal-overlay').remove()">
              Back to Shop
            </a>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    } catch (err) {
      Toast.show(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-shield-check"></i> Try Again`;
    }
  },

  // -------------------------------------------------------------
  // PROFILE VIEW (LISTINGS, PURCHASES, SALES)
  // -------------------------------------------------------------
  async renderProfile(activeTab = 'purchases') {
    const container = document.getElementById('app-view');

    if (!AuthManager.isLoggedIn()) {
      window.location.hash = '#login';
      return;
    }

    container.innerHTML = `
      <div class="container">
        <!-- Header -->
        <div class="profile-header-card">
          <div class="profile-info">
            <img src="${AuthManager.currentUser.avatar}" alt="${AuthManager.currentUser.name}" class="profile-avatar-large" />
            <div>
              <h1 class="font-heading" style="font-size: 2rem;">${AuthManager.currentUser.name}</h1>
              <p style="color: var(--text-muted); font-size: 0.9rem;">${AuthManager.currentUser.email}</p>
              <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.4rem;">${AuthManager.currentUser.bio || 'Collector & Sneaker Reseller'}</p>
            </div>
          </div>
          <div>
            <a href="#sell" class="btn btn-primary btn-sm"><i class="fa-solid fa-tag"></i> List New Pair</a>
          </div>
        </div>

        <!-- Metric Counters -->
        <div class="profile-stats-grid" id="profile-stats-container">
          <div class="profile-stat-card">
            <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Total Purchases</span>
            <span class="stat-val" id="stat-purchases">0</span>
          </div>
          <div class="profile-stat-card">
            <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Active Listings</span>
            <span class="stat-val" id="stat-listings">0</span>
          </div>
          <div class="profile-stat-card">
            <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Total Sales</span>
            <span class="stat-val" id="stat-sales">0</span>
          </div>
          <div class="profile-stat-card">
            <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Total Revenue</span>
            <span class="stat-val text-accent" id="stat-earnings">₹0</span>
          </div>
        </div>

        <!-- Tabbed Navigation -->
        <div class="tab-nav">
          <button class="tab-btn ${activeTab === 'purchases' ? 'active' : ''}" onclick="App.renderProfile('purchases')">
            <i class="fa-solid fa-bag-shopping"></i> My Purchases & Resell
          </button>
          <button class="tab-btn ${activeTab === 'listings' ? 'active' : ''}" onclick="App.renderProfile('listings')">
            <i class="fa-solid fa-tags"></i> My Listings
          </button>
          <button class="tab-btn ${activeTab === 'sales' ? 'active' : ''}" onclick="App.renderProfile('sales')">
            <i class="fa-solid fa-hand-holding-dollar"></i> My Sales
          </button>
        </div>

        <!-- Tab Content -->
        <div id="profile-tab-content">
          ${this.renderSkeletons(2)}
        </div>
      </div>
    `;

    // Load data
    try {
      const meData = await ApiService.getMe();
      document.getElementById('stat-purchases').innerText = meData.stats.purchasesCount;
      document.getElementById('stat-listings').innerText = meData.stats.activeListings;
      document.getElementById('stat-sales').innerText = meData.stats.salesCount;
      document.getElementById('stat-earnings').innerText = this.formatPrice(meData.stats.totalEarnings);

      const tabContent = document.getElementById('profile-tab-content');

      if (activeTab === 'purchases') {
        const { orders } = await ApiService.getMyOrders();
        if (orders.length === 0) {
          tabContent.innerHTML = `
            <div style="background: var(--bg-card); padding: 3rem; text-align: center; border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
              <p style="color: var(--text-secondary); margin-bottom: 1rem;">You have not purchased any sneakers yet.</p>
              <a href="#shop" class="btn btn-primary btn-sm">Browse Marketplace</a>
            </div>
          `;
        } else {
          tabContent.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 1.2rem;">
              ${orders.map(o => `
                <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap;">
                  <div style="display: flex; align-items: center; gap: 1.2rem;">
                    <img src="${o.primary_image}" style="width: 80px; height: 60px; object-fit: contain; background: var(--bg-secondary); border-radius: var(--radius-sm);" />
                    <div>
                      <div style="font-size: 0.78rem; color: var(--text-muted);">ORDER: <strong>${o.order_number}</strong> • ${o.created_at.split(' ')[0]}</div>
                      <h3 style="font-family: var(--font-heading); font-size: 1.15rem; margin: 0.1rem 0;">${o.title}</h3>
                      <div style="font-size: 0.85rem; color: var(--text-secondary);">
                        Paid: <strong>${this.formatPrice(o.total_amount)}</strong> • Size: UK ${o.size} • Status: <span class="badge badge-new" style="font-size: 0.65rem;">${o.order_status}</span>
                      </div>
                    </div>
                  </div>

                  <!-- The Crucial "Resell This Pair" Button! -->
                  <div>
                    ${o.is_resold === 1 ? `
                      <span class="badge badge-resell"><i class="fa-solid fa-check"></i> Relisted for Resale</span>
                    ` : `
                      <a href="#resell?id=${o.id}" class="btn btn-primary btn-sm">
                        <i class="fa-solid fa-rotate"></i> Resell This Pair
                      </a>
                    `}
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        }
      } else if (activeTab === 'listings') {
        const { sneakers } = await ApiService.getSneakers({ seller_id: AuthManager.currentUser.id, include_sold: 'true' });
        if (sneakers.length === 0) {
          tabContent.innerHTML = `
            <div style="background: var(--bg-card); padding: 3rem; text-align: center; border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
              <p style="color: var(--text-secondary); margin-bottom: 1rem;">You have zero sneakers listed for sale.</p>
              <a href="#sell" class="btn btn-primary btn-sm">List A Sneaker Now</a>
            </div>
          `;
        } else {
          tabContent.innerHTML = `
            <div class="product-grid">
              ${sneakers.map(s => `
                <div class="product-card">
                  <div class="product-card-thumb">
                    <div class="card-badges">
                      <span class="badge ${s.is_sold === 1 ? 'badge-sold' : 'badge-new'}">${s.is_sold === 1 ? 'SOLD' : 'ACTIVE'}</span>
                      <span class="badge" style="background: rgba(255,255,255,0.1); color: #fff;">UK ${s.size}</span>
                    </div>
                    <img src="${s.primary_image}" alt="${s.title}" />
                  </div>
                  <div class="product-card-body">
                    <span class="card-brand">${s.brand}</span>
                    <h3 class="card-title">${s.title}</h3>
                    <div class="card-price" style="margin-bottom: 0.8rem;">${this.formatPrice(s.price)}</div>
                    
                    <div style="display: flex; gap: 0.4rem; margin-top: auto;">
                      ${s.is_sold === 0 ? `
                        <button class="btn btn-secondary btn-sm" style="flex: 1;" onclick="App.markAsSold(${s.id})">Mark Sold</button>
                      ` : ''}
                      <button class="btn btn-danger btn-sm" onclick="App.deleteListing(${s.id})"><i class="fa-solid fa-trash"></i></button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        }
      } else if (activeTab === 'sales') {
        const { sales } = await ApiService.getMySales();
        if (sales.length === 0) {
          tabContent.innerHTML = `
            <div style="background: var(--bg-card); padding: 3rem; text-align: center; border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
              <p style="color: var(--text-secondary);">No sales yet. Once buyers pick up your listings, they will show here!</p>
            </div>
          `;
        } else {
          tabContent.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              ${sales.map(sale => `
                <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.2rem; display: flex; align-items: center; justify-content: space-between;">
                  <div style="display: flex; align-items: center; gap: 1rem;">
                    <img src="${sale.primary_image}" style="width: 70px; height: 50px; object-fit: contain;" />
                    <div>
                      <strong>${sale.title}</strong>
                      <div style="font-size: 0.82rem; color: var(--text-muted);">Sold to ${sale.buyer_name} • Order: ${sale.order_number}</div>
                    </div>
                  </div>
                  <div style="font-family: var(--font-heading); font-size: 1.2rem; font-weight: 700; color: var(--accent);">
                    +${this.formatPrice(sale.price)}
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        }
      }
    } catch (err) {
      console.error('Profile tab error:', err);
    }
  },

  async markAsSold(sneakerId) {
    if (!confirm('Mark this listing as sold?')) return;
    try {
      await ApiService.updateSneaker(sneakerId, { is_sold: 1 });
      Toast.show('Listing updated as sold.', 'success');
      this.renderProfile('listings');
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  },

  async deleteListing(sneakerId) {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await ApiService.deleteSneaker(sneakerId);
      Toast.show('Listing deleted.', 'info');
      this.renderProfile('listings');
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  },

  // -------------------------------------------------------------
  // WISHLIST VIEW
  // -------------------------------------------------------------
  async renderWishlist() {
    const container = document.getElementById('app-view');

    if (!AuthManager.isLoggedIn()) {
      window.location.hash = '#login';
      return;
    }

    container.innerHTML = `
      <div class="container">
        <h1 class="font-display" style="font-size: 3.2rem; line-height: 1; margin-bottom: 2rem;">SAVED SNEAKERS</h1>
        <div class="product-grid" id="wishlist-grid">
          ${this.renderSkeletons(4)}
        </div>
      </div>
    `;

    try {
      const data = await ApiService.getWishlist();
      const grid = document.getElementById('wishlist-grid');

      if (data.wishlist.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; background: var(--bg-card); padding: 3rem; text-align: center; border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
            <div style="font-size: 2rem; color: var(--text-muted); margin-bottom: 1rem;"><i class="fa-regular fa-heart"></i></div>
            <h2 class="font-heading" style="font-size: 1.5rem; margin-bottom: 0.5rem;">Your Wishlist Is Empty</h2>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Tap the heart icon on any sneaker card to keep track of its price movement.</p>
            <a href="#shop" class="btn btn-primary btn-sm">Explore Drops</a>
          </div>
        `;
        return;
      }

      grid.innerHTML = data.wishlist.map(s => this.createProductCardHtml(s)).join('');
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  },

  // -------------------------------------------------------------
  // AUTH (LOGIN & REGISTER) VIEW
  // -------------------------------------------------------------
  renderAuth(isRegister = false) {
    const container = document.getElementById('app-view');

    container.innerHTML = `
      <div class="container" style="max-width: 480px; padding-top: 1rem;">
        <div style="background: var(--bg-card); backdrop-filter: blur(16px); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 2.2rem; box-shadow: var(--shadow-lg);">
          
          <!-- Auth Tabs -->
          <div style="display: flex; border-bottom: 1px solid var(--border-color); margin-bottom: 1.5rem;">
            <button 
              class="tab-btn ${!isRegister ? 'active' : ''}" 
              style="flex: 1; text-align: center;" 
              onclick="App.renderAuth(false)">
              Log In
            </button>
            <button 
              class="tab-btn ${isRegister ? 'active' : ''}" 
              style="flex: 1; text-align: center;" 
              onclick="App.renderAuth(true)">
              Register
            </button>
          </div>

          <!-- Demo Quick Login Button for Viva / Testing -->
          <div style="background: rgba(204,255,0,0.1); border: 1px dashed var(--accent); border-radius: var(--radius-md); padding: 0.9rem; margin-bottom: 1.5rem; text-align: center;">
            <p style="font-size: 0.8rem; color: var(--accent); font-weight: 600; margin-bottom: 0.4rem;">
              ⚡ College Viva / Evaluator 1-Click Login:
            </p>
            <button class="btn btn-primary btn-sm btn-block" onclick="App.loginDemoUser()">
              <i class="fa-solid fa-bolt"></i> Log In As Demo User
            </button>
          </div>

          <form id="auth-form" onsubmit="App.handleAuthSubmit(event, ${isRegister})">
            ${isRegister ? `
              <div style="margin-bottom: 1.2rem;">
                <label class="filter-label">Full Name</label>
                <input type="text" class="form-control" name="name" placeholder="Sneakerhead Rahul" required />
              </div>
            ` : ''}

            <div style="margin-bottom: 1.2rem;">
              <label class="filter-label">Email Address</label>
              <input type="email" class="form-control" name="email" placeholder="you@soleswap.com" required />
            </div>

            <div style="margin-bottom: 1.5rem;">
              <label class="filter-label">Password</label>
              <input type="password" class="form-control" name="password" placeholder="••••••••" required />
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="btn-auth-submit">
              ${isRegister ? 'Create SoleSwap Account' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    `;
  },

  async loginDemoUser() {
    try {
      await AuthManager.login('demo@soleswap.com', 'password123');
      window.location.hash = '#home';
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  },

  async handleAuthSubmit(e, isRegister) {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('btn-auth-submit');
    btn.disabled = true;

    try {
      if (isRegister) {
        await AuthManager.register(form.name.value, form.email.value, form.password.value);
      } else {
        await AuthManager.login(form.email.value, form.password.value);
      }
      window.location.hash = '#home';
    } catch (err) {
      Toast.show(err.message, 'error');
      btn.disabled = false;
    }
  },

  // -------------------------------------------------------------
  // 404 NOT FOUND VIEW
  // -------------------------------------------------------------
  render404() {
    const container = document.getElementById('app-view');
    container.innerHTML = `
      <div class="container" style="text-align: center; padding: 5rem 1.5rem;">
        <h1 class="font-display text-accent" style="font-size: 7rem; line-height: 1;">404</h1>
        <h2 class="font-heading" style="font-size: 2rem; margin-bottom: 0.8rem;">PAIR NOT FOUND</h2>
        <p style="color: var(--text-secondary); max-width: 480px; margin: 0 auto 2rem;">
          The grail you're looking for was either sold out or never dropped on this URL.
        </p>
        <a href="#shop" class="btn btn-primary"><i class="fa-solid fa-house"></i> Return to Marketplace</a>
      </div>
    `;
  }
};

window.App = App;

// Bootstrap on DOM load
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
