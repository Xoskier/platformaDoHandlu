const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');

router.get('/items', storeController.getStoreItems);
router.post('/buy', storeController.buyItem);

module.exports = router;