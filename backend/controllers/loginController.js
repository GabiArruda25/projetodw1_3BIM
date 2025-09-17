const { query } = require('../database');
const path = require('path');
const fs = require('fs');

exports.verificarEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email é obrigatório' });

    const result = await query('SELECT nome_usuario FROM usuario WHERE email_usuario = $1', [email]);
    
    if (result.rows.length > 0) {
      res.json({ 
        status: 'existe', 
        nome: result.rows[0].nome_usuario 
      });
    } else {
      res.json({ status: 'nao_existe' });
    }
  } catch (error) {
    console.error('Erro ao verificar email:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.verificarSenha = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) return res.status(400).json({ error: 'Email e senha são obrigatórios' });

    const result = await query('SELECT * FROM usuario WHERE email_usuario = $1 AND senha_usuario = $2', [email, senha]);
    
    if (result.rows.length > 0) {
      const usuario = result.rows[0];
      // Salvar informações do usuário na sessão/cookie
      res.cookie('usuarioId', usuario.id_usuario, { httpOnly: true });
      res.cookie('usuarioNome', usuario.nome_usuario, { httpOnly: false });
      res.cookie('usuarioTipo', usuario.tipo_usuario, { httpOnly: false });
      
      res.json({ 
        status: 'ok', 
        usuario: {
          id: usuario.id_usuario,
          nome: usuario.nome_usuario,
          email: usuario.email_usuario,
          tipo: usuario.tipo_usuario
        }
      });
    } else {
      res.json({ status: 'senha_incorreta' });
    }
  } catch (error) {
    console.error('Erro ao verificar senha:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) return res.status(400).json({ error: 'Email e senha são obrigatórios' });

    const result = await query('SELECT * FROM usuario WHERE email_usuario=$1', [email]);
    if (result.rows.length === 0 || result.rows[0].senha_usuario !== senha)
      return res.status(401).json({ error: 'Email ou senha incorretos' });

    res.json({ message: 'Login realizado com sucesso', usuario: result.rows[0] });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.abrirLogin = async (req, res) => {
  try {
    // Caminho correto para o arquivo HTML de login
    const caminhoLogin = path.join(__dirname, '../frontend/login/login.html');
    
    // Verificar se o arquivo existe
    if (!fs.existsSync(caminhoLogin)) {
      console.error('Arquivo de login não encontrado:', caminhoLogin);
      
      // Tentar caminho alternativo (para desenvolvimento)
      const caminhoAlternativo = path.join(__dirname, '../../frontend/login/login.html');
      if (fs.existsSync(caminhoAlternativo)) {
        console.log('Usando caminho alternativo:', caminhoAlternativo);
        return res.sendFile(caminhoAlternativo);
      }
      
      return res.status(404).json({ 
        error: 'Arquivo de login não encontrado',
        detalhes: `Procurando em: ${caminhoLogin}`
      });
    }
    
    res.sendFile(caminhoLogin);
  } catch (error) {
    console.error('Erro ao abrir login:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
}

exports.abrirCadastro = async (req, res) => {
  try {
    // Caminho para o arquivo HTML de cadastro
    const caminhoCadastro = path.join(__dirname, '../frontend/cadastro/cadastro.html');
    
    // Verificar se o arquivo existe
    if (!fs.existsSync(caminhoCadastro)) {
      console.error('Arquivo de cadastro não encontrado:', caminhoCadastro);
      
      // Tentar caminho alternativo
      const caminhoAlternativo = path.join(__dirname, '../../frontend/cadastro/cadastro.html');
      if (fs.existsSync(caminhoAlternativo)) {
        console.log('Usando caminho alternativo:', caminhoAlternativo);
        return res.sendFile(caminhoAlternativo);
      }
      
      return res.status(404).json({ 
        error: 'Arquivo de cadastro não encontrado',
        detalhes: `Procurando em: ${caminhoCadastro}`
      });
    }
    
    res.sendFile(caminhoCadastro);
  } catch (error) {
    console.error('Erro ao abrir cadastro:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
}

exports.cadastrar = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    // Verificar se o email já existe
    const emailExiste = await query('SELECT id_usuario FROM usuario WHERE email_usuario = $1', [email]);
    if (emailExiste.rows.length > 0) {
      return res.status(400).json({ error: 'Este email já está cadastrado' });
    }

    // Inserir novo usuário
    const result = await query(
      'INSERT INTO usuario (nome_usuario, email_usuario, senha_usuario) VALUES ($1, $2, $3) RETURNING id_usuario, nome_usuario, email_usuario',
      [nome, email, senha]
    );

    res.status(201).json({ 
      message: 'Usuário cadastrado com sucesso',
      usuario: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao cadastrar usuário:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
};

exports.logout = async (req, res) => {
  try {
    // Limpar cookies
    res.clearCookie('usuarioId');
    res.clearCookie('usuarioNome');
    res.clearCookie('usuarioTipo');
    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error) {
    console.error('Erro no logout:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
}

// Nova função para verificar autenticação
exports.verificarAutenticacao = async (req, res) => {
  try {
    const usuarioId = req.cookies.usuarioId;
    const usuarioNome = req.cookies.usuarioNome;
    const usuarioTipo = req.cookies.usuarioTipo;

    if (!usuarioId) {
      return res.status(401).json({ 
        autenticado: false,
        error: 'Usuário não autenticado' 
      });
    }

    // Verificar se o usuário ainda existe no banco
    const result = await query('SELECT id_usuario, nome_usuario, email_usuario, tipo_usuario FROM usuario WHERE id_usuario = $1', [usuarioId]);
    
    if (result.rows.length === 0) {
      // Limpar cookies se usuário não existe mais
      res.clearCookie('usuarioId');
      res.clearCookie('usuarioNome');
      res.clearCookie('usuarioTipo');
      
      return res.status(401).json({ 
        autenticado: false,
        error: 'Usuário não encontrado' 
      });
    }

    res.json({
      autenticado: true,
      usuario: {
        id: result.rows[0].id_usuario,
        nome: result.rows[0].nome_usuario,
        email: result.rows[0].email_usuario,
        tipo: result.rows[0].tipo_usuario
      }
    });
  } catch (error) {
    console.error('Erro ao verificar autenticação:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
}