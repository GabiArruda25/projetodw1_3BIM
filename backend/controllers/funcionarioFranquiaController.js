const { query } = require('../database');
const path = require('path');

exports.abrirCrudFuncionarioFranquia = (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/funcionarioFranquia/funcionarioFranquia.html'));
}

exports.listarFuncionariosFranquia = async (req, res) => {
  try {
    const result = await query('SELECT * FROM funcionario_franquia ORDER BY id_funcionario');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar funcionários:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.criarFuncionarioFranquia = async (req, res) => {
  try {
    const { id_funcionario, nome_funcionario, id_franquia, email } = req.body;
    if (!nome_funcionario || !id_franquia || !email) return res.status(400).json({ error: 'Campos obrigatórios faltando' });

    const result = await query(
      'INSERT INTO funcionario_franquia (id_funcionario, nome_funcionario, id_franquia, email) VALUES ($1,$2,$3,$4) RETURNING *',
      [id_funcionario, nome_funcionario, id_franquia, email]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar funcionário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Obter, atualizar e deletar seguem o mesmo padrão de franquia/pessoa


exports.obterFuncionarioFranquia = async (req, res) => {
  res.status(501).json({ message: 'Função obterFuncionarioFranquia não implementada.' });
};

exports.atualizarFuncionarioFranquia = async (req, res) => {
  res.status(501).json({ message: 'Função atualizarFuncionarioFranquia não implementada.' });
};

exports.deletarFuncionarioFranquia = async (req, res) => {
  res.status(501).json({ message: 'Função deletarFuncionarioFranquia não implementada.' });
};



exports.obterFuncionarioFranquia = async (req, res) => {
  res.status(501).json({ message: 'Função obterFuncionarioFranquia não implementada.' });
};

exports.atualizarFuncionarioFranquia = async (req, res) => {
  res.status(501).json({ message: 'Função atualizarFuncionarioFranquia não implementada.' });
};

exports.deletarFuncionarioFranquia = async (req, res) => {
  res.status(501).json({ message: 'Função deletarFuncionarioFranquia não implementada.' });
};

