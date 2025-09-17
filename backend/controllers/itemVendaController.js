const { query } = require('../database');

exports.listarItensVenda = async (req, res) => {
  try {
    const result = await query('SELECT * FROM item_venda ORDER BY id_item');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar itens da venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarItemVenda = async (req, res) => {
  try {
    const { id_item, id_venda, id_produto, quantidade, preco } = req.body;
    if (!id_venda || !id_produto || !quantidade || !preco)
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });

    const result = await query(
      'INSERT INTO item_venda (id_item, id_venda, id_produto, quantidade, preco) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [id_item, id_venda, id_produto, quantidade, preco]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar item da venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}


exports.abrirCrudItemVenda = async (req, res) => {
  try {
    res.json({ message: 'CRUD de Itens de Venda aberto com sucesso' });
  } catch (error) {
    console.error('Erro ao abrir CRUD de itens de venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.obterItemVenda = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await query('SELECT * FROM item_venda WHERE id_item=$1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Item de venda não encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter item de venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.atualizarItemVenda = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { id_venda, id_produto, quantidade, preco } = req.body;

    const existing = await query('SELECT * FROM item_venda WHERE id_item=$1', [id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Item de venda não encontrado' });

    const updated = {
      id_venda: id_venda ?? existing.rows[0].id_venda,
      id_produto: id_produto ?? existing.rows[0].id_produto,
      quantidade: quantidade ?? existing.rows[0].quantidade,
      preco: preco ?? existing.rows[0].preco
    };

    const result = await query(
      'UPDATE item_venda SET id_venda=$1, id_produto=$2, quantidade=$3, preco=$4 WHERE id_item=$5 RETURNING *',
      [updated.id_venda, updated.id_produto, updated.quantidade, updated.preco, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar item de venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.deletarItemVenda = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await query('DELETE FROM item_venda WHERE id_item=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar item de venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

