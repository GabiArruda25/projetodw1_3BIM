const express = require('express');
const router = express.Router();
const vendaController = require('../controllers/vendaController');

// CRUD de Vendas
router.get('/abrirCrudVenda', vendaController.abrirCrudVenda);
router.get('/', vendaController.listarVendas);
router.post('/', vendaController.criarVenda);
router.get('/:id', vendaController.obterVenda);
router.put('/:id', vendaController.atualizarVenda);
router.delete('/:id', vendaController.deletarVenda);

module.exports = router;
