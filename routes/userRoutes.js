const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/', userController.createUser);
router.post('/login', userController.loginUser);
router.get('/:id', userController.getUser);
router.get('/:id/items', userController.getUserItems);

module.exports = router;