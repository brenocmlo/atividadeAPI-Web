const express = require('express');
const router = express.Router();
const stockMovementController = require('../controllers/stockMovementController');

router.get('/', stockMovementController.listStockMovements);
router.get('/:id', stockMovementController.getStockMovementById);
router.get('/product/:productId', stockMovementController.getStockMovementsByProduct);
router.post('/', stockMovementController.createStockMovement);

module.exports = router;
