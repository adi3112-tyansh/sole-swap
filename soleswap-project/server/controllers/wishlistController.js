/**
 * Wishlist Controller: manages user wishlist items
 */
const db = require('../db/database');

exports.getWishlist = (req, res) => {
  try {
    const items = db.prepare(`
      SELECT w.id as wishlist_id, w.created_at as added_at,
             s.id, s.title, s.brand, s.size, s.condition, s.category,
             s.price, s.original_price, s.primary_image, s.is_sold,
             u.name as seller_name
      FROM wishlists w
      JOIN sneakers s ON w.sneaker_id = s.id
      JOIN users u ON s.seller_id = u.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `).all(req.user.id);

    return res.json({
      count: items.length,
      wishlist: items
    });
  } catch (err) {
    console.error('getWishlist error:', err);
    return res.status(500).json({ error: 'Server error retrieving wishlist.' });
  }
};

exports.addToWishlist = (req, res) => {
  try {
    const { sneaker_id } = req.body;
    if (!sneaker_id) {
      return res.status(400).json({ error: 'Sneaker ID is required.' });
    }

    const sneaker = db.prepare('SELECT id FROM sneakers WHERE id = ?').get(sneaker_id);
    if (!sneaker) {
      return res.status(404).json({ error: 'Sneaker not found.' });
    }

    const existing = db.prepare('SELECT id FROM wishlists WHERE user_id = ? AND sneaker_id = ?').get(req.user.id, sneaker_id);
    if (existing) {
      return res.status(200).json({ message: 'Item is already in your wishlist.' });
    }

    db.prepare('INSERT INTO wishlists (user_id, sneaker_id) VALUES (?, ?)').run(req.user.id, sneaker_id);
    return res.status(201).json({ message: 'Added to wishlist!' });
  } catch (err) {
    console.error('addToWishlist error:', err);
    return res.status(500).json({ error: 'Server error updating wishlist.' });
  }
};

exports.removeFromWishlist = (req, res) => {
  try {
    const { sneakerId } = req.params;
    db.prepare('DELETE FROM wishlists WHERE user_id = ? AND sneaker_id = ?').run(req.user.id, sneakerId);
    return res.json({ message: 'Removed from wishlist.' });
  } catch (err) {
    console.error('removeFromWishlist error:', err);
    return res.status(500).json({ error: 'Server error removing item.' });
  }
};

exports.checkWishlist = (req, res) => {
  try {
    const { sneakerId } = req.params;
    const exists = db.prepare('SELECT id FROM wishlists WHERE user_id = ? AND sneaker_id = ?').get(req.user.id, sneakerId);
    return res.json({ inWishlist: Boolean(exists) });
  } catch (err) {
    console.error('checkWishlist error:', err);
    return res.status(500).json({ error: 'Server error checking wishlist.' });
  }
};
