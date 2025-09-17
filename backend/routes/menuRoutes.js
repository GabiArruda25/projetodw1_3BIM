const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');

// Rota principal do sistema (menu inicial)
router.get('/', menuController.abrirMenu);

module.exports = router;
