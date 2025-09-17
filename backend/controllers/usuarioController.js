const { query } = require('../database');
const path = require('path');

exports.abrirCrudUsuario = (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/usuario/usuario.html'));
}

exports.listarUsuarios = async (req, res) => {
  try {
    const result = await query('SELECT * FROM usuario ORDER BY id_usuario');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarUsuario = async (req, res) => {
  try {
    const { id_usuario, nome_usuario, email_usuario, senha_usuario, tipo_usuario } = req.body;
    if (!nome_usuario || !email_usuario || !senha_usuario)
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email_usuario)) return res.status(400).json({ error: 'Email inválido' });

    const result = await query(
      'INSERT INTO usuario (id_usuario, nome_usuario, email_usuario, senha_usuario, tipo_usuario) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [id_usuario, nome_usuario, email_usuario, senha_usuario, tipo_usuario || 'cliente']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    if (error.code === '23505') return res.status(400).json({ error: 'Email já cadastrado' });
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.obterUsuario = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await query('SELECT * FROM usuario WHERE id_usuario = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.atualizarUsuario = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nome_usuario, email_usuario, senha_usuario, tipo_usuario } = req.body;

    const existing = await query('SELECT * FROM usuario WHERE id_usuario=$1', [id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Usuário não encontrado' });

    const updated = {
      nome_usuario: nome_usuario ?? existing.rows[0].nome_usuario,
      email_usuario: email_usuario ?? existing.rows[0].email_usuario,
      senha_usuario: senha_usuario ?? existing.rows[0].senha_usuario,
      tipo_usuario: tipo_usuario ?? existing.rows[0].tipo_usuario
    };

    const result = await query(
      'UPDATE usuario SET nome_usuario=$1, email_usuario=$2, senha_usuario=$3, tipo_usuario=$4 WHERE id_usuario=$5 RETURNING *',
      [updated.nome_usuario, updated.email_usuario, updated.senha_usuario, updated.tipo_usuario, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.deletarUsuario = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await query('DELETE FROM usuario WHERE id_usuario=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}


// Promove usuário para um papel (cliente, funcionario, gerente); para gerente master use /tornarMaster
exports.promoverUsuario = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { role } = req.body;
    const rolesPermitidos = ['cliente','funcionario','gerente'];
    if (!rolesPermitidos.includes(role)) return res.status(400).json({ error: 'Role inválida' });
    const result = await query('UPDATE usuario SET tipo_usuario=$1 WHERE id_usuario=$2 RETURNING *', [role, id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao promover usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Torna/Remove gerente master (apenas master pode executar; aqui apenas a lógica SQL)
exports.tornarMaster = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { master } = req.body; // true/false
    const result = await query('UPDATE usuario SET is_master=$1 WHERE id_usuario=$2 RETURNING *', [!!master, id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar master:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
