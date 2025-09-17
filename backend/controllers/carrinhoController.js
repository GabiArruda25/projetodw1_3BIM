const { query } = require('../database');

exports.listarCarrinhos = async (req, res) => {
  try {
    const result = await query('SELECT * FROM carrinho ORDER BY id_carrinho');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar carrinhos:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarCarrinho = async (req, res) => {
  try {
    const { id_carrinho, id_usuario, id_produto, quantidade } = req.body;
    if (!id_usuario || !id_produto || !quantidade)
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });

    const result = await query(
      'INSERT INTO carrinho (id_carrinho, id_usuario, id_produto, quantidade) VALUES ($1,$2,$3,$4) RETURNING *',
      [id_carrinho, id_usuario, id_produto, quantidade]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao adicionar ao carrinho:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.deletarCarrinho = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await query('DELETE FROM carrinho WHERE id_carrinho=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao remover do carrinho:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}


exports.abrirCrudCarrinho = (req, res) => {
  res.status(501).json({ message: 'Função abrirCrudCarrinho não implementada.' });
};

exports.obterCarrinho = async (req, res) => {
  res.status(501).json({ message: 'Função obterCarrinho não implementada.' });
};

exports.atualizarCarrinho = async (req, res) => {
  res.status(501).json({ message: 'Função atualizarCarrinho não implementada.' });
};

