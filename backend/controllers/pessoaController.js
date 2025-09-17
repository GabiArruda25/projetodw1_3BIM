const pessoaController = {
  getAll: async (req, res) => {
    try {
      const result = await req.db.query('SELECT * FROM pessoa ORDER BY id_pessoa');
      res.json(result.rows);
    } catch (error) {
      console.error('Erro ao obter todas as pessoas:', error);
      res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await req.db.query('SELECT * FROM pessoa WHERE id_pessoa = $1', [id]);
      if (result.rows.length > 0) {
        res.json(result.rows[0]);
      } else {
        res.status(404).json({ message: 'Pessoa não encontrada.' });
      }
    } catch (error) {
      console.error('Erro ao obter pessoa por ID:', error);
      res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  create: async (req, res) => {
    try {
      const { nome_pessoa, cpf_pessoa, email_pessoa, telefone_pessoa, endereco_pessoa, data_nascimento } = req.body;
      if (!nome_pessoa) {
        return res.status(400).json({ error: 'Nome é obrigatório' });
      }
      
      const result = await req.db.query(
        'INSERT INTO pessoa (nome_pessoa, cpf_pessoa, email_pessoa, telefone_pessoa, endereco_pessoa, data_nascimento) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [nome_pessoa, cpf_pessoa || null, email_pessoa || null, telefone_pessoa || null, endereco_pessoa || null, data_nascimento || null]
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Erro ao criar pessoa:', error);
      res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nome_pessoa, cpf_pessoa, email_pessoa, telefone_pessoa, endereco_pessoa, data_nascimento } = req.body;
      
      const existing = await req.db.query('SELECT * FROM pessoa WHERE id_pessoa = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ message: 'Pessoa não encontrada para atualização.' });
      }

      const updated = {
        nome_pessoa: nome_pessoa ?? existing.rows[0].nome_pessoa,
        cpf_pessoa: cpf_pessoa ?? existing.rows[0].cpf_pessoa,
        email_pessoa: email_pessoa ?? existing.rows[0].email_pessoa,
        telefone_pessoa: telefone_pessoa ?? existing.rows[0].telefone_pessoa,
        endereco_pessoa: endereco_pessoa ?? existing.rows[0].endereco_pessoa,
        data_nascimento: data_nascimento ?? existing.rows[0].data_nascimento
      };

      const result = await req.db.query(
        'UPDATE pessoa SET nome_pessoa = $1, cpf_pessoa = $2, email_pessoa = $3, telefone_pessoa = $4, endereco_pessoa = $5, data_nascimento = $6 WHERE id_pessoa = $7 RETURNING *',
        [updated.nome_pessoa, updated.cpf_pessoa, updated.email_pessoa, updated.telefone_pessoa, updated.endereco_pessoa, updated.data_nascimento, id]
      );
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Erro ao atualizar pessoa:', error);
      res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  remove: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await req.db.query('DELETE FROM pessoa WHERE id_pessoa = $1 RETURNING *', [id]);
      if (result.rows.length > 0) {
        res.json({ message: 'Pessoa removida com sucesso.' });
      } else {
        res.status(404).json({ message: 'Pessoa não encontrada para remoção.' });
      }
    } catch (error) {
      console.error('Erro ao remover pessoa:', error);
      res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  abrirCrudPessoa: async (req, res) => {
    try {
      const path = require('path');
      res.redirect('/pessoa/pessoa.html');
    } catch (error) {
      console.error('Erro ao abrir CRUD de pessoas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },
};

module.exports = pessoaController;
