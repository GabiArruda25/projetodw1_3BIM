// Script para verificar autenticação em páginas protegidas
function verificarAutenticacao() {
  const usuarioId = localStorage.getItem('usuarioId');
  const usuarioTipo = localStorage.getItem('usuarioTipo');
  
  if (!usuarioId) {
    alert('Você precisa fazer login para acessar esta página.');
    window.location.href = '/frontend/login/login.html';
    return false;
  }
  
  return true;
}

function verificarPermissaoAdmin() {
  const usuarioTipo = localStorage.getItem('usuarioTipo');
  
  if (usuarioTipo !== 'admin') {
    alert('Você não tem permissão para acessar esta página.');
    window.location.href = '/menu';
    return false;
  }
  
  return true;
}

// Executar verificação ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
  // Verificar se a página atual requer autenticação
  const paginasProtegidas = [
    '/produto/',
    '/pessoa/',
    '/franquia/',
    '/venda/',
    '/carrinho/',
    '/relatorios/'
  ];
  
  const paginasAdmin = [
    '/produto/',
    '/pessoa/',
    '/franquia/',
    '/venda/',
    '/relatorios/'
  ];
  
  const urlAtual = window.location.pathname;
  
  // Verificar se é uma página protegida
  const isPaginaProtegida = paginasProtegidas.some(pagina => urlAtual.includes(pagina));
  const isPaginaAdmin = paginasAdmin.some(pagina => urlAtual.includes(pagina));
  
  if (isPaginaProtegida) {
    if (!verificarAutenticacao()) {
      return;
    }
    
    if (isPaginaAdmin && !verificarPermissaoAdmin()) {
      return;
    }
  }
});

