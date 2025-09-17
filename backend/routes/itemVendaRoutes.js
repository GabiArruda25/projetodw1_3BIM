const express = require('express');
const router = express.Router();
const itemVendaController = require('../controllers/itemVendaController');

// CRUD de Itens de Venda
router.get('/abrirCrudItemVenda', itemVendaController.abrirCrudItemVenda);
router.get('/', itemVendaController.listarItensVenda);
router.post('/', itemVendaController.criarItemVenda);
router.get('/:id', itemVendaController.obterItemVenda);
router.put('/:id', itemVendaController.atualizarItemVenda);
router.delete('/:id', itemVendaController.deletarItemVenda);

module.exports = router;
