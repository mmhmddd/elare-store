const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { createPreOrder, getPreOrders, updatePreOrderStatus } = require('../controllers/preOrderController');
const router = express.Router();
router.post('/', createPreOrder); // public request
router.get('/', requireAdmin, getPreOrders);
router.patch('/:id/status', requireAdmin, updatePreOrderStatus);
module.exports = router;
