const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const produtoController = require('../controllers/produtoController');

// Configuração do multer para upload de imagens
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, 'produto-' + uniqueSuffix + extension);
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Apenas arquivos de imagem são permitidos!'), false);
        }
    }
});

// CRUD de Produtos
router.get('/abrirCrudProduto', produtoController.abrirCrudProduto);
router.get('/listar', produtoController.listarProdutos);
router.get('/', produtoController.listarProdutos);
router.post('/', upload.single('imagem'), produtoController.criarProduto);
router.get('/:id', produtoController.obterProduto);
router.put('/:id', upload.single('imagem'), produtoController.atualizarProduto);
router.delete('/:id', produtoController.deletarProduto);

module.exports = router;
