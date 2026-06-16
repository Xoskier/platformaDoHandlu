const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');

router.post('/list', tradeController.listOnMarket);
router.post('/buy', tradeController.buyFromMarket);

module.exports = router;