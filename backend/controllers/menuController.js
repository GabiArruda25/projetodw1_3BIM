const { query } = require('../database');

exports.listarMenu = async (req, res) => {
  try {
    const result = await query('SELECT * FROM produto ORDER BY categoria, nome_produto');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar menu:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

exports.abrirMenu = async (req, res) => {
  try {
    // Verificar se há cookie de tipo de usuário
    const usuarioTipo = req.cookies.usuarioTipo;
    
    if (usuarioTipo === 'admin') {
      res.redirect('../frontend/menu.html');
    } else {
      res.redirect('../frontend/menu-cliente.html');
    }
  } catch (error) {
    console.error('Erro ao abrir menu:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

