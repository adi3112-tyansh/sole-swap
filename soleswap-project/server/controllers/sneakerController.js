/**
 * Sneaker Controller: handles marketplace listings, search, filtering, and resale logic
 */
const db = require('../db/database');

exports.getAllSneakers = (req, res) => {
  try {
    const {
      search,
      brand,
      size,
      condition,
      category,
      min_price,
      max_price,
      sort,
      seller_id,
      include_sold,
      limit = 50,
      offset = 0
    } = req.query;

    let query = `
      SELECT s.*, u.name as seller_name, u.avatar as seller_avatar,
        (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE sneaker_id = s.id) as avg_rating,
        (SELECT COUNT(*) FROM reviews WHERE sneaker_id = s.id) as review_count
      FROM sneakers s
      JOIN users u ON s.seller_id = u.id
      WHERE 1=1
    `;
    const params = [];

    // Filter out sold items unless requested
    if (include_sold !== 'true') {
      query += ' AND s.is_sold = 0';
    }

    // Filter by seller
    if (seller_id) {
      query += ' AND s.seller_id = ?';
      params.push(Number(seller_id));
    }

    // Search query
    if (search && search.trim() !== '') {
      const term = `%${search.trim().toLowerCase()}%`;
      query += ' AND (LOWER(s.title) LIKE ? OR LOWER(s.brand) LIKE ? OR LOWER(s.model) LIKE ? OR LOWER(s.colorway) LIKE ?)';
      params.push(term, term, term, term);
    }

    // Brand filter (can be comma-separated or single)
    if (brand && brand.trim() !== '' && brand !== 'All') {
      const brands = brand.split(',').map(b => b.trim());
      const placeholders = brands.map(() => '?').join(',');
      query += ` AND s.brand IN (${placeholders})`;
      params.push(...brands);
    }

    // Condition filter
    if (condition && condition.trim() !== '' && condition !== 'All') {
      const conditions = condition.split(',').map(c => c.trim());
      const placeholders = conditions.map(() => '?').join(',');
      query += ` AND s.condition IN (${placeholders})`;
      params.push(...conditions);
    }

    // Category filter
    if (category && category.trim() !== '' && category !== 'All') {
      query += ' AND LOWER(s.category) = LOWER(?)';
      params.push(category.trim());
    }

    // Size filter
    if (size && !isNaN(size)) {
      query += ' AND s.size = ?';
      params.push(parseFloat(size));
    }

    // Price range
    if (min_price && !isNaN(min_price)) {
      query += ' AND s.price >= ?';
      params.push(parseFloat(min_price));
    }
    if (max_price && !isNaN(max_price)) {
      query += ' AND s.price <= ?';
      params.push(parseFloat(max_price));
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query += ' ORDER BY s.price ASC';
        break;
      case 'price_desc':
        query += ' ORDER BY s.price DESC';
        break;
      case 'popular':
        query += ' ORDER BY s.views DESC, s.id DESC';
        break;
      case 'newest':
      default:
        query += ' ORDER BY s.created_at DESC';
        break;
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const sneakers = db.prepare(query).all(...params);

    // Parse image JSON strings
    const formatted = sneakers.map(s => ({
      ...s,
      images: s.images ? JSON.parse(s.images) : [s.primary_image]
    }));

    return res.json({
      count: formatted.length,
      sneakers: formatted
    });
  } catch (err) {
    console.error('getAllSneakers error:', err);
    return res.status(500).json({ error: 'Server error retrieving sneakers.' });
  }
};

exports.getSneakerById = (req, res) => {
  try {
    const { id } = req.params;

    // Increment views
    db.prepare('UPDATE sneakers SET views = views + 1 WHERE id = ?').run(id);

    const sneaker = db.prepare(`
      SELECT s.*, u.name as seller_name, u.avatar as seller_avatar, u.bio as seller_bio, u.created_at as seller_joined,
        (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE sneaker_id = s.id) as avg_rating,
        (SELECT COUNT(*) FROM reviews WHERE sneaker_id = s.id) as review_count,
        (SELECT COUNT(*) FROM sneakers WHERE seller_id = s.seller_id) as seller_total_listings
      FROM sneakers s
      JOIN users u ON s.seller_id = u.id
      WHERE s.id = ?
    `).get(id);

    if (!sneaker) {
      return res.status(404).json({ error: 'Sneaker listing not found.' });
    }

    sneaker.images = sneaker.images ? JSON.parse(sneaker.images) : [sneaker.primary_image];

    // Fetch reviews
    const reviews = db.prepare(`
      SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.sneaker_id = ?
      ORDER BY r.created_at DESC
    `).all(id);

    // Fetch price history for Chart.js
    const priceHistory = db.prepare(`
      SELECT record_date, price
      FROM price_history
      WHERE sneaker_id = ?
      ORDER BY record_date ASC
    `).all(id);

    // If no explicit price history exists, seed a realistic 5-point price trend
    let history = priceHistory;
    if (!history || history.length === 0) {
      const p = sneaker.price;
      history = [
        { record_date: '5 mos ago', price: Math.round(p * 0.90) },
        { record_date: '4 mos ago', price: Math.round(p * 0.94) },
        { record_date: '3 mos ago', price: Math.round(p * 0.92) },
        { record_date: '2 mos ago', price: Math.round(p * 0.98) },
        { record_date: '1 mo ago', price: Math.round(p * 1.05) },
        { record_date: 'Current', price: p }
      ];
    }

    return res.json({
      sneaker,
      reviews,
      priceHistory: history
    });
  } catch (err) {
    console.error('getSneakerById error:', err);
    return res.status(500).json({ error: 'Server error retrieving sneaker details.' });
  }
};

exports.createSneaker = (req, res) => {
  try {
    const {
      title,
      brand,
      model,
      colorway,
      size,
      condition,
      category,
      price,
      original_price,
      description,
      imageUrl
    } = req.body;

    if (!title || !brand || !size || !condition || !price) {
      return res.status(400).json({ error: 'Title, brand, size, condition, and price are required.' });
    }

    // Determine images: check uploaded files from multer, or imageUrl string/array
    let imagesArr = [];
    if (req.files && req.files.length > 0) {
      imagesArr = req.files.map(f => `/uploads/${f.filename}`);
    } else if (imageUrl) {
      imagesArr = Array.isArray(imageUrl) ? imageUrl : [imageUrl];
    }

    if (imagesArr.length === 0) {
      // Default high quality sneaker placeholder
      imagesArr = ['https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80'];
    }

    const primaryImage = imagesArr[0];
    const origPrice = original_price ? parseFloat(original_price) : parseFloat(price);

    const stmt = db.prepare(`
      INSERT INTO sneakers (
        title, brand, model, colorway, size, condition, category,
        price, original_price, description, primary_image, images, seller_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      title.trim(),
      brand.trim(),
      model ? model.trim() : title.trim(),
      colorway ? colorway.trim() : 'Standard',
      parseFloat(size),
      condition.trim(),
      category ? category.trim() : 'Lifestyle',
      parseFloat(price),
      origPrice,
      description ? description.trim() : 'Authentic sneaker, excellent shape.',
      primaryImage,
      JSON.stringify(imagesArr),
      req.user.id
    );

    const newId = Number(result.lastInsertRowid);

    // Seed initial price history entry
    db.prepare('INSERT INTO price_history (sneaker_id, record_date, price) VALUES (?, ?, ?)')
      .run(newId, 'Current', parseFloat(price));

    const newSneaker = db.prepare('SELECT * FROM sneakers WHERE id = ?').get(newId);
    newSneaker.images = JSON.parse(newSneaker.images);

    return res.status(201).json({
      message: 'Sneaker listed successfully!',
      sneaker: newSneaker
    });
  } catch (err) {
    console.error('createSneaker error:', err);
    return res.status(500).json({ error: 'Server error listing sneaker.' });
  }
};

exports.updateSneaker = (req, res) => {
  try {
    const { id } = req.params;
    const sneaker = db.prepare('SELECT * FROM sneakers WHERE id = ?').get(id);

    if (!sneaker) {
      return res.status(404).json({ error: 'Sneaker not found.' });
    }

    if (sneaker.seller_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized. You do not own this listing.' });
    }

    const {
      title,
      brand,
      size,
      condition,
      category,
      price,
      description,
      is_sold
    } = req.body;

    const updates = [];
    const params = [];

    if (title) { updates.push('title = ?'); params.push(title.trim()); }
    if (brand) { updates.push('brand = ?'); params.push(brand.trim()); }
    if (size) { updates.push('size = ?'); params.push(parseFloat(size)); }
    if (condition) { updates.push('condition = ?'); params.push(condition.trim()); }
    if (category) { updates.push('category = ?'); params.push(category.trim()); }
    if (price) {
      updates.push('price = ?');
      params.push(parseFloat(price));
      // Track price update
      db.prepare('INSERT INTO price_history (sneaker_id, record_date, price) VALUES (?, ?, ?)')
        .run(id, new Date().toISOString().split('T')[0], parseFloat(price));
    }
    if (description !== undefined) { updates.push('description = ?'); params.push(description.trim()); }
    if (is_sold !== undefined) { updates.push('is_sold = ?'); params.push(Number(is_sold)); }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    params.push(id);
    db.prepare(`UPDATE sneakers SET ${updates.join(', ')} WHERE id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM sneakers WHERE id = ?').get(id);
    updated.images = updated.images ? JSON.parse(updated.images) : [updated.primary_image];

    return res.json({ message: 'Sneaker listing updated successfully!', sneaker: updated });
  } catch (err) {
    console.error('updateSneaker error:', err);
    return res.status(500).json({ error: 'Server error updating sneaker.' });
  }
};

exports.deleteSneaker = (req, res) => {
  try {
    const { id } = req.params;
    const sneaker = db.prepare('SELECT * FROM sneakers WHERE id = ?').get(id);

    if (!sneaker) {
      return res.status(404).json({ error: 'Sneaker not found.' });
    }

    if (sneaker.seller_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized. You do not own this listing.' });
    }

    db.prepare('DELETE FROM sneakers WHERE id = ?').run(id);

    return res.json({ message: 'Sneaker listing deleted successfully.' });
  } catch (err) {
    console.error('deleteSneaker error:', err);
    return res.status(500).json({ error: 'Server error deleting sneaker.' });
  }
};

/**
 * Resell Feature:
 * Allows a user who purchased a pair to list it for resale.
 * Calculates profit/loss comparison vs original price paid.
 */
exports.resellSneaker = (req, res) => {
  try {
    const { id } = req.params; // sneaker_id or order_id
    const { resale_price, condition, description, new_images } = req.body;

    if (!resale_price || isNaN(resale_price)) {
      return res.status(400).json({ error: 'A valid resale price is required.' });
    }

    // Check if user has an order for this sneaker
    const order = db.prepare(`
      SELECT o.*, s.title, s.brand, s.model, s.colorway, s.size, s.category, s.primary_image, s.images
      FROM orders o
      JOIN sneakers s ON o.sneaker_id = s.id
      WHERE (o.sneaker_id = ? OR o.id = ?) AND o.buyer_id = ?
    `).get(id, id, req.user.id);

    if (!order) {
      return res.status(403).json({ error: 'You can only resell sneakers you have previously purchased.' });
    }

    const originalPaid = order.price;
    const newPrice = parseFloat(resale_price);
    const profitOrLoss = newPrice - originalPaid;
    const profitPercentage = ((profitOrLoss / originalPaid) * 100).toFixed(1);

    const imagesToUse = new_images && new_images.length > 0 ? JSON.stringify(new_images) : (order.images || JSON.stringify([order.primary_image]));
    const primaryImg = new_images && new_images.length > 0 ? new_images[0] : order.primary_image;

    // Create a new resale listing
    const insertStmt = db.prepare(`
      INSERT INTO sneakers (
        title, brand, model, colorway, size, condition, category,
        price, original_price, description, primary_image, images, seller_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertStmt.run(
      order.title,
      order.brand,
      order.model,
      order.colorway,
      order.size,
      condition || 'Like New',
      order.category || 'Lifestyle',
      newPrice,
      originalPaid,
      description || `Relisted via SoleSwap Resale. Originally bought for ₹${originalPaid.toLocaleString('en-IN')}.`,
      primaryImg,
      imagesToUse,
      req.user.id
    );

    const newSneakerId = Number(result.lastInsertRowid);

    // Mark order as resold
    db.prepare('UPDATE orders SET is_resold = 1 WHERE id = ?').run(order.id);

    // Seed price history showing resale price hop
    db.prepare('INSERT INTO price_history (sneaker_id, record_date, price) VALUES (?, ?, ?)')
      .run(newSneakerId, 'Bought', originalPaid);
    db.prepare('INSERT INTO price_history (sneaker_id, record_date, price) VALUES (?, ?, ?)')
      .run(newSneakerId, 'Resale Listed', newPrice);

    return res.status(201).json({
      message: 'Sneaker relisted successfully for resale!',
      resaleListingId: newSneakerId,
      originalPrice: originalPaid,
      resalePrice: newPrice,
      profitOrLoss,
      profitPercentage: `${profitPercentage}%`
    });
  } catch (err) {
    console.error('resellSneaker error:', err);
    return res.status(500).json({ error: 'Server error processing resale listing.' });
  }
};

exports.addReview = (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
    }

    const sneaker = db.prepare('SELECT id FROM sneakers WHERE id = ?').get(id);
    if (!sneaker) {
      return res.status(404).json({ error: 'Sneaker not found.' });
    }

    db.prepare(`
      INSERT INTO reviews (sneaker_id, user_id, rating, comment)
      VALUES (?, ?, ?, ?)
    `).run(id, req.user.id, parseInt(rating), comment ? comment.trim() : '');

    return res.status(201).json({ message: 'Review submitted successfully!' });
  } catch (err) {
    console.error('addReview error:', err);
    return res.status(500).json({ error: 'Server error submitting review.' });
  }
};
