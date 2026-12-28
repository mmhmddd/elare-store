const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
  createOrder, getOrders, getOrder, updateOrderStatus,
} = require('../controllers/orderController');

const router = express.Router();

router.post('/', createOrder); // public checkout
router.get('/', requireAdmin, getOrders);
router.get('/:id', requireAdmin, getOrder);
router.patch('/:id/status', requireAdmin, updateOrderStatus);

module.exports = router;
