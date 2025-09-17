const { query } = require('../database');
const path = require('path');

exports.abrirCrudFranquia = (req, res) => {
  try {
    res.sendFile(path.join(__dirname, '../../frontend/franquia/franquia.html'));
  } catch (error) {
    console.error('Erro ao abrir CRUD de franquias:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.listarFranquias = async (req, res) => {
  try {
    const result = await query('SELECT * FROM franquia ORDER BY id_franquia');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar franquias:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarFranquia = async (req, res) => {
  try {
    const { nome_franquia, endereco_franquia, telefone_franquia, email_franquia, responsavel_franquia } = req.body;
    if (!nome_franquia) {
      return res.status(400).json({ error: 'Nome da franquia é obrigatório' });
    }

    const result = await query(
      'INSERT INTO franquia (nome_franquia, endereco_franquia, telefone_franquia, email_franquia, responsavel_franquia) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nome_franquia, endereco_franquia || null, telefone_franquia || null, email_franquia || null, responsavel_franquia || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar franquia:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.obterFranquia = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await query('SELECT * FROM franquia WHERE id_franquia = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Franquia não encontrada' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter franquia:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.atualizarFranquia = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nome_franquia, endereco_franquia, telefone_franquia, email_franquia, responsavel_franquia } = req.body;

    const existing = await query('SELECT * FROM franquia WHERE id_franquia = $1', [id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Franquia não encontrada' });

    const updated = {
      nome_franquia: nome_franquia ?? existing.rows[0].nome_franquia,
      endereco_franquia: endereco_franquia ?? existing.rows[0].endereco_franquia,
      telefone_franquia: telefone_franquia ?? existing.rows[0].telefone_franquia,
      email_franquia: email_franquia ?? existing.rows[0].email_franquia,
      responsavel_franquia: responsavel_franquia ?? existing.rows[0].responsavel_franquia
    };

    const result = await query(
      'UPDATE franquia SET nome_franquia=$1, endereco_franquia=$2, telefone_franquia=$3, email_franquia=$4, responsavel_franquia=$5 WHERE id_franquia=$6 RETURNING *',
      [updated.nome_franquia, updated.endereco_franquia, updated.telefone_franquia, updated.email_franquia, updated.responsavel_franquia, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar franquia:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.deletarFranquia = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await query('DELETE FROM franquia WHERE id_franquia=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar franquia:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
