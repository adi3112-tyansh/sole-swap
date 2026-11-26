/**
 * Database setup using better-sqlite3
 * Creates tables if they don't already exist and configures pragmas.
 */
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'soleswap.db');
const db = new Database(DB_PATH);

// Enable foreign keys and WAL mode for better concurrency and performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize database schema
function initDatabase() {
  db.exec(`
    -- Users Table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      bio TEXT DEFAULT 'Sneakerhead & Collector',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Sneakers Table
    CREATE TABLE IF NOT EXISTS sneakers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT,
      colorway TEXT,
      size REAL NOT NULL,
      condition TEXT NOT NULL, -- 'New', 'Like New', 'Used'
      category TEXT NOT NULL,  -- 'Basketball', 'Lifestyle', 'Running', 'Limited'
      price REAL NOT NULL,     -- Current listing price in INR
      original_price REAL,     -- Original retail or prior purchase price
      description TEXT,
      primary_image TEXT NOT NULL,
      images TEXT,             -- JSON string array of image URLs
      seller_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      is_sold INTEGER DEFAULT 0,
      views INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Orders Table
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sneaker_id INTEGER NOT NULL REFERENCES sneakers(id) ON DELETE CASCADE,
      price REAL NOT NULL,
      shipping_fee REAL DEFAULT 0,
      total_amount REAL NOT NULL,
      shipping_name TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      shipping_city TEXT NOT NULL,
      shipping_pincode TEXT NOT NULL,
      shipping_phone TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT DEFAULT 'Completed',
      order_status TEXT DEFAULT 'Delivered',
      is_resold INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Wishlists Table
    CREATE TABLE IF NOT EXISTS wishlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sneaker_id INTEGER NOT NULL REFERENCES sneakers(id) ON DELETE CASCADE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, sneaker_id)
    );

    -- Reviews / Ratings Table
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sneaker_id INTEGER NOT NULL REFERENCES sneakers(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Price History Table (powers Chart.js trend charts)
    CREATE TABLE IF NOT EXISTS price_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sneaker_id INTEGER NOT NULL REFERENCES sneakers(id) ON DELETE CASCADE,
      record_date TEXT NOT NULL,
      price REAL NOT NULL
    );
  `);
}

initDatabase();

module.exports = db;
