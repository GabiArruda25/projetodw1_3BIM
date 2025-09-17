const { query } = require('../database');

// Lista todos os pagamentos
exports.listarPagamentos = async (req, res) => {
  try {
    const result = await query('SELECT * FROM pagamento ORDER BY id_pagamento DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar pagamentos:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Cria um novo pagamento
exports.criarPagamento = async (req, res) => {
  try {
    const { id_venda, metodo, valor, status } = req.body;
    if (!id_venda || !metodo || !valor) {
      return res.status(400).json({ error: 'id_venda, metodo e valor são obrigatórios' });
    }
    const st = status ?? 'pendente';
    const result = await query(
      `INSERT INTO pagamento (id_venda, metodo, valor, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id_venda, metodo, valor, st]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Obtém um pagamento por id
exports.obterPagamento = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await query('SELECT * FROM pagamento WHERE id_pagamento=$1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pagamento não encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Atualiza um pagamento
exports.atualizarPagamento = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { metodo, valor, status } = req.body;
    const existing = await query('SELECT * FROM pagamento WHERE id_pagamento=$1', [id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Pagamento não encontrado' });

    const updated = {
      metodo: metodo ?? existing.rows[0].metodo,
      valor: valor ?? existing.rows[0].valor,
      status: status ?? existing.rows[0].status
    };

    const result = await query(
      'UPDATE pagamento SET metodo=$1, valor=$2, status=$3 WHERE id_pagamento=$4 RETURNING *',
      [updated.metodo, updated.valor, updated.status, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Deleta um pagamento
exports.deletarPagamento = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await query('DELETE FROM pagamento WHERE id_pagamento=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}