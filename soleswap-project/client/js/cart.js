/**
 * Cart Manager: LocalStorage based cart with live count and checkout bridge
 */
const CartManager = {
  STORAGE_KEY: 'soleswap_cart',

  getItems() {
    try {
      const items = localStorage.getItem(this.STORAGE_KEY);
      return items ? JSON.parse(items) : [];
    } catch {
      return [];
    }
  },

  saveItems(items) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
    this.updateBadge();
  },

  addItem(sneaker) {
    const items = this.getItems();
    // Unique check: since each listed pair is a distinct physical pair
    const exists = items.some(item => item.id === sneaker.id);
    if (exists) {
      Toast.show('This pair is already in your cart!', 'info');
      return false;
    }

    items.push({
      id: sneaker.id,
      title: sneaker.title,
      brand: sneaker.brand,
      size: sneaker.size,
      condition: sneaker.condition,
      price: sneaker.price,
      primary_image: sneaker.primary_image || (sneaker.images && sneaker.images[0]),
      seller_name: sneaker.seller_name || 'SoleSwap Verified Seller'
    });

    this.saveItems(items);
    Toast.show(`Added "${sneaker.title}" to cart!`, 'success');
    return true;
  },

  removeItem(sneakerId) {
    let items = this.getItems();
    items = items.filter(item => item.id !== sneakerId);
    this.saveItems(items);
    Toast.show('Item removed from cart.', 'info');
  },

  clearCart() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.updateBadge();
  },

  getCount() {
    return this.getItems().length;
  },

  getSubtotal() {
    return this.getItems().reduce((sum, item) => sum + item.price, 0);
  },

  getShippingFee() {
    const subtotal = this.getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal > 10000 ? 0 : 350; // Free shipping over ₹10k
  },

  getTotal() {
    return this.getSubtotal() + this.getShippingFee();
  },

  updateBadge() {
    const badges = document.querySelectorAll('.cart-count-badge');
    const count = this.getCount();
    badges.forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};

window.CartManager = CartManager;
