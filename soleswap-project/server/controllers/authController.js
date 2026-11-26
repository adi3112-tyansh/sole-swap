/**
 * Auth Controller: handles user registration, authentication, and profile
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { JWT_SECRET } = require('../middleware/auth');

exports.register = (req, res) => {
  try {
    const { name, email, password, avatar, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    // Check existing email
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);
    const defaultAvatar = avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name.trim())}`;
    const userBio = bio || 'Passionate Sneaker Collector & Trader';

    const stmt = db.prepare(`
      INSERT INTO users (name, email, password, avatar, bio)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(name.trim(), email.toLowerCase().trim(), hashedPassword, defaultAvatar, userBio);

    const user = {
      id: Number(result.lastInsertRowid),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      avatar: defaultAvatar,
      bio: userBio
    };

    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      message: 'Account created successfully!',
      token,
      user
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Server error during registration.' });
  }
};

exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      created_at: user.created_at
    };

    const token = jwt.sign(safeUser, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      message: 'Logged in successfully!',
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during login.' });
  }
};

exports.getMe = (req, res) => {
  try {
    const user = db.prepare('SELECT id, name, email, avatar, bio, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Aggregate statistics
    const listingsCount = db.prepare('SELECT COUNT(*) as count FROM sneakers WHERE seller_id = ?').get(user.id).count;
    const activeListings = db.prepare('SELECT COUNT(*) as count FROM sneakers WHERE seller_id = ? AND is_sold = 0').get(user.id).count;
    const purchasesCount = db.prepare('SELECT COUNT(*) as count FROM orders WHERE buyer_id = ?').get(user.id).count;
    
    const salesStmt = db.prepare(`
      SELECT COUNT(*) as count, COALESCE(SUM(o.price), 0) as total_earnings
      FROM orders o
      JOIN sneakers s ON o.sneaker_id = s.id
      WHERE s.seller_id = ?
    `);
    const salesData = salesStmt.get(user.id);

    const wishlistCount = db.prepare('SELECT COUNT(*) as count FROM wishlists WHERE user_id = ?').get(user.id).count;

    return res.json({
      user,
      stats: {
        totalListings: listingsCount,
        activeListings,
        purchasesCount,
        salesCount: salesData.count,
        totalEarnings: salesData.total_earnings,
        wishlistCount
      }
    });
  } catch (err) {
    console.error('getMe error:', err);
    return res.status(500).json({ error: 'Server error fetching user profile.' });
  }
};

exports.updateProfile = (req, res) => {
  try {
    const { name, avatar, bio } = req.body;
    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name.trim());
    }
    if (avatar) {
      updates.push('avatar = ?');
      params.push(avatar.trim());
    }
    if (bio !== undefined) {
      updates.push('bio = ?');
      params.push(bio.trim());
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    params.push(req.user.id);
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);

    const updatedUser = db.prepare('SELECT id, name, email, avatar, bio, created_at FROM users WHERE id = ?').get(req.user.id);
    return res.json({ message: 'Profile updated successfully!', user: updatedUser });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Server error updating profile.' });
  }
};
