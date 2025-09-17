const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

// CRUD de Usuários
router.get('/abrirCrudUsuario', usuarioController.abrirCrudUsuario);
router.get('/', usuarioController.listarUsuarios);
router.post('/', usuarioController.criarUsuario);
router.get('/:id', usuarioController.obterUsuario);
router.put('/:id', usuarioController.atualizarUsuario);
router.delete('/:id', usuarioController.deletarUsuario);


// Promoção e master
router.post('/:id/promover', usuarioController.promoverUsuario);
router.post('/:id/master', usuarioController.tornarMaster);

module.exports = router;

