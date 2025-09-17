const express = require('express');
const router = express.Router();
const loginController = require('../controllers/loginController');

// Rotas de Login
router.get('/abrirLogin', loginController.abrirLogin); // abre tela de login
router.post('/verificarEmail', loginController.verificarEmail); // verifica se email existe
router.post('/verificarSenha', loginController.verificarSenha); // verifica senha
router.post('/cadastrar', loginController.cadastrar); // cadastra novo usuário
router.post('/', loginController.login); // faz autenticação
router.post('/logout', loginController.logout); // encerra sessão

module.exports = router;
