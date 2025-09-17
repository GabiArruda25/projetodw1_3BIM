const { query } = require('../database');

exports.listarVendas = async (req, res) => {
  try {
    const result = await query('SELECT * FROM venda ORDER BY id_venda');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar vendas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarVenda = async (req, res) => {
  try {
    const { id_usuario, id_franquia, valor_total, status, observacoes } = req.body;
    if (!valor_total) return res.status(400).json({ error: 'Valor total é obrigatório' });

    const result = await query(
      'INSERT INTO venda (id_usuario, id_franquia, valor_total, status, observacoes) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [id_usuario || null, id_franquia || null, valor_total, status || 'pendente', observacoes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.obterVenda = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await query('SELECT * FROM venda WHERE id_venda=$1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Venda não encontrada' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.atualizarVenda = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { id_usuario, id_franquia, valor_total, status, observacoes } = req.body;

    const existing = await query('SELECT * FROM venda WHERE id_venda=$1', [id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Venda não encontrada' });

    const updated = {
      id_usuario: id_usuario ?? existing.rows[0].id_usuario,
      id_franquia: id_franquia ?? existing.rows[0].id_franquia,
      valor_total: valor_total ?? existing.rows[0].valor_total,
      status: status ?? existing.rows[0].status,
      observacoes: observacoes ?? existing.rows[0].observacoes
    };

    const result = await query(
      'UPDATE venda SET id_usuario=$1, id_franquia=$2, valor_total=$3, status=$4, observacoes=$5 WHERE id_venda=$6 RETURNING *',
      [updated.id_usuario, updated.id_franquia, updated.valor_total, updated.status, updated.observacoes, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.deletarVenda = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await query('DELETE FROM venda WHERE id_venda=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar venda:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}


exports.abrirCrudVenda = async (req, res) => {
  try {
    const path = require('path');
    res.sendFile(path.join(__dirname, '../../frontend/venda/venda.html'));
  } catch (error) {
    console.error('Erro ao abrir CRUD de vendas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

