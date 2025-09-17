const { query } = require('../database');
const path = require('path');
const fs = require('fs');

exports.listarProdutos = async (req, res) => {
  try {
    const result = await query('SELECT * FROM produto ORDER BY id_produto');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarProduto = async (req, res) => {
  try {
    const { nome_produto, preco, categoria, descricao, ativo } = req.body;
    if (!nome_produto || preco === undefined || !categoria) {
      return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios' });
    }

    let imagem_url = null;
    if (req.file) {
      imagem_url = `/uploads/${req.file.filename}`;
    }

    const result = await query(
      'INSERT INTO produto (nome_produto, preco, categoria, descricao, imagem_url, ativo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [nome_produto, parseFloat(preco), categoria, descricao || null, imagem_url, ativo !== 'false']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.abrirCrudProduto = (req, res) => {
  try {
    res.sendFile(path.join(__dirname, '../../frontend/produto/produto.html'));
  } catch (error) {
    console.error('Erro ao abrir CRUD de produtos:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.obterProduto = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await query('SELECT * FROM produto WHERE id_produto = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter produto:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.atualizarProduto = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nome_produto, preco, categoria, descricao, ativo } = req.body;

    const existing = await query('SELECT * FROM produto WHERE id_produto = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    let imagem_url = existing.rows[0].imagem_url;
    
    // Se uma nova imagem foi enviada
    if (req.file) {
      // Remover imagem antiga se existir
      if (existing.rows[0].imagem_url) {
        const oldImagePath = path.join(__dirname, '../../', existing.rows[0].imagem_url);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      imagem_url = `/uploads/${req.file.filename}`;
    }

    const updated = {
      nome_produto: nome_produto ?? existing.rows[0].nome_produto,
      preco: preco ? parseFloat(preco) : existing.rows[0].preco,
      categoria: categoria ?? existing.rows[0].categoria,
      descricao: descricao ?? existing.rows[0].descricao,
      imagem_url: imagem_url,
      ativo: ativo !== undefined ? (ativo !== 'false') : existing.rows[0].ativo
    };

    const result = await query(
      'UPDATE produto SET nome_produto=$1, preco=$2, categoria=$3, descricao=$4, imagem_url=$5, ativo=$6 WHERE id_produto=$7 RETURNING *',
      [updated.nome_produto, updated.preco, updated.categoria, updated.descricao, updated.imagem_url, updated.ativo, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.deletarProduto = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    // Buscar o produto para obter o caminho da imagem
    const existing = await query('SELECT * FROM produto WHERE id_produto = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    
    // Remover imagem se existir
    if (existing.rows[0].imagem_url) {
      const imagePath = path.join(__dirname, '../../', existing.rows[0].imagem_url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    const result = await query('DELETE FROM produto WHERE id_produto=$1 RETURNING *', [id]);
    res.json({ message: 'Produto deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};
