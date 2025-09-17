const express = require('express');
const router = express.Router();
const funcionarioFranquiaController = require('../controllers/funcionarioFranquiaController');

// CRUD de Funcionário da Franquia
router.get('/abrirCrudFuncionarioFranquia', funcionarioFranquiaController.abrirCrudFuncionarioFranquia);
router.get('/', funcionarioFranquiaController.listarFuncionariosFranquia);
router.post('/', funcionarioFranquiaController.criarFuncionarioFranquia);
router.get('/:id', funcionarioFranquiaController.obterFuncionarioFranquia);
router.put('/:id', funcionarioFranquiaController.atualizarFuncionarioFranquia);
router.delete('/:id', funcionarioFranquiaController.deletarFuncionarioFranquia);

module.exports = router;
