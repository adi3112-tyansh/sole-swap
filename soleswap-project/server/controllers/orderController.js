/**
 * Order Controller: handles sneaker checkout, simulated payments, order receipts, and history
 */
const db = require('../db/database');

exports.createOrder = (req, res) => {
  try {
    const {
      sneaker_id,
      shipping_name,
      shipping_address,
      shipping_city,
      shipping_pincode,
      shipping_phone,
      payment_method = 'UPI'
    } = req.body;

    if (!sneaker_id || !shipping_name || !shipping_address || !shipping_city || !shipping_pincode || !shipping_phone) {
      return res.status(400).json({ error: 'Please provide sneaker ID and complete shipping details.' });
    }

    const sneaker = db.prepare('SELECT * FROM sneakers WHERE id = ?').get(sneaker_id);
    if (!sneaker) {
      return res.status(404).json({ error: 'Sneaker listing not found.' });
    }

    if (sneaker.is_sold === 1) {
      return res.status(400).json({ error: 'This sneaker has already been sold.' });
    }

    if (sneaker.seller_id === req.user.id) {
      return res.status(400).json({ error: 'You cannot purchase your own listing.' });
    }

    const shippingFee = sneaker.price > 10000 ? 0 : 350; // Free shipping over ₹10k
    const totalAmount = sneaker.price + shippingFee;
    const orderNumber = `SS-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // Begin transaction
    const executeOrder = db.transaction(() => {
      // 1. Mark sneaker as sold
      db.prepare('UPDATE sneakers SET is_sold = 1 WHERE id = ?').run(sneaker_id);

      // 2. Insert order record
      const orderStmt = db.prepare(`
        INSERT INTO orders (
          order_number, buyer_id, sneaker_id, price, shipping_fee, total_amount,
          shipping_name, shipping_address, shipping_city, shipping_pincode, shipping_phone,
          payment_method, payment_status, order_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = orderStmt.run(
        orderNumber,
        req.user.id,
        sneaker_id,
        sneaker.price,
        shippingFee,
        totalAmount,
        shipping_name.trim(),
        shipping_address.trim(),
        shipping_city.trim(),
        shipping_pincode.trim(),
        shipping_phone.trim(),
        payment_method,
        'Completed',
        'Delivered'
      );

      return result.lastInsertRowid;
    });

    const newOrderId = executeOrder();
    const createdOrder = db.prepare(`
      SELECT o.*, s.title, s.brand, s.size, s.condition, s.primary_image,
             u.name as seller_name, u.email as seller_email
      FROM orders o
      JOIN sneakers s ON o.sneaker_id = s.id
      JOIN users u ON s.seller_id = u.id
      WHERE o.id = ?
    `).get(newOrderId);

    return res.status(201).json({
      message: 'Order placed successfully! Congratulations on your pickup.',
      order: createdOrder
    });
  } catch (err) {
    console.error('createOrder error:', err);
    return res.status(500).json({ error: 'Server error placing order.' });
  }
};

exports.getMyOrders = (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT o.*, s.title, s.brand, s.size, s.condition, s.primary_image, s.original_price,
             u.name as seller_name
      FROM orders o
      JOIN sneakers s ON o.sneaker_id = s.id
      JOIN users u ON s.seller_id = u.id
      WHERE o.buyer_id = ?
      ORDER BY o.created_at DESC
    `).all(req.user.id);

    return res.json({
      count: orders.length,
      orders
    });
  } catch (err) {
    console.error('getMyOrders error:', err);
    return res.status(500).json({ error: 'Server error retrieving orders.' });
  }
};

exports.getMySales = (req, res) => {
  try {
    const sales = db.prepare(`
      SELECT o.*, s.title, s.brand, s.size, s.primary_image,
             buyer.name as buyer_name, buyer.email as buyer_email
      FROM orders o
      JOIN sneakers s ON o.sneaker_id = s.id
      JOIN users buyer ON o.buyer_id = buyer.id
      WHERE s.seller_id = ?
      ORDER BY o.created_at DESC
    `).all(req.user.id);

    const totalRevenue = sales.reduce((sum, item) => sum + item.price, 0);

    return res.json({
      count: sales.length,
      totalRevenue,
      sales
    });
  } catch (err) {
    console.error('getMySales error:', err);
    return res.status(500).json({ error: 'Server error retrieving sales.' });
  }
};

exports.getOrderById = (req, res) => {
  try {
    const { id } = req.params;
    const order = db.prepare(`
      SELECT o.*, s.title, s.brand, s.size, s.condition, s.primary_image,
             seller.name as seller_name, seller.email as seller_email
      FROM orders o
      JOIN sneakers s ON o.sneaker_id = s.id
      JOIN users seller ON s.seller_id = seller.id
      WHERE o.id = ? AND (o.buyer_id = ? OR s.seller_id = ?)
    `).get(id, req.user.id, req.user.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found or unauthorized.' });
    }

    return res.json({ order });
  } catch (err) {
    console.error('getOrderById error:', err);
    return res.status(500).json({ error: 'Server error retrieving order details.' });
  }
};
