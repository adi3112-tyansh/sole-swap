const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth, orderController.createOrder);
router.get('/mine', requireAuth, orderController.getMyOrders);
router.get('/sales', requireAuth, orderController.getMySales);
router.get('/:id', requireAuth, orderController.getOrderById);

module.exports = router;
