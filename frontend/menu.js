function handleUserAction(action) {
  if (action === "sair") {
    logout2();
  }
}

function abrirFranquias() {
  window.location.href = 'https://3001-i5wrpyyn9on5qz3fgegyz-9031ff5d.manusvm.computer/franquia/abrirCrudFranquia';
}

function abrirCardapio() {
  window.location.href = './cardapio/cardapio.html';
}

function abrirVendas() {
  window.location.href = 'https://3001-i5wrpyyn9on5qz3fgegyz-9031ff5d.manusvm.computer/venda/abrirCrudVenda';
}

function abrirCarrinho() {
  window.location.href = './carrinho/carrinho.html';
}

// Controle dos menus dropdown
function toggleDropdown(event) {
  event.preventDefault();
  const menuItem = event.target.closest('.nav__menu-item');
  const submenu = menuItem.querySelector('.nav__submenu');
  
  if (submenu) {
    // Fechar outros menus abertos
    document.querySelectorAll('.nav__menu-item.active').forEach(item => {
      if (item !== menuItem) {
        item.classList.remove('active');
      }
    });
    
    // Alternar o menu atual
    menuItem.classList.toggle('active');
  }
}

// Fechar menus ao clicar fora
document.addEventListener('click', function(event) {
  if (!event.target.closest('.nav__menu-item')) {
    document.querySelectorAll('.nav__menu-item.active').forEach(item => {
      item.classList.remove('active');
    });
  }
});

// Gerenciamento do carrinho
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

function adicionarAoCarrinho(produto) {
  const itemExistente = carrinho.find(item => item.id === produto.id);
  
  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      quantidade: 1
    });
  }
  
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  atualizarContadorCarrinho();
}

function removerDoCarrinho(produtoId) {
  carrinho = carrinho.filter(item => item.id !== produtoId);
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  atualizarContadorCarrinho();
}

function atualizarQuantidade(produtoId, novaQuantidade) {
  const item = carrinho.find(item => item.id === produtoId);
  if (item) {
    if (novaQuantidade <= 0) {
      removerDoCarrinho(produtoId);
    } else {
      item.quantidade = novaQuantidade;
      localStorage.setItem('carrinho', JSON.stringify(carrinho));
      atualizarContadorCarrinho();
    }
  }
}

function atualizarContadorCarrinho() {
  const contador = document.getElementById('carrinhoContador');
  const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
  if (contador) {
    contador.textContent = totalItens;
  }
}

function usuarioAutorizado() {
  const nome = localStorage.getItem('usuarioNome');
  return !!nome;
}

async function logout2() {
  try {
    await fetch('https://3001-i5wrpyyn9on5qz3fgegyz-9031ff5d.manusvm.computer/logout', { 
      method: 'POST', 
      credentials: 'include' 
    });
  } catch (err) {
    console.warn('Erro no logout:', err);
  } finally {
    // Limpar localStorage
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('usuarioNome');
    localStorage.removeItem('usuarioTipo');
    localStorage.removeItem('carrinho');
    
    window.location.href = './login/login.html';
  }
}

function verPedidos() {
  alert('Funcionalidade de pedidos em desenvolvimento!');
}

// Inicialização
window.onload = () => {
  const combobox = document.getElementById("oUsuario");
  const usuarioNome = localStorage.getItem('usuarioNome');
  const usuarioTipo = localStorage.getItem('usuarioTipo');
  
  if (combobox && usuarioNome) {
    combobox.options[0].text = usuarioNome;
  }
  
  // Controle de acesso baseado no tipo de usuário
  if (usuarioTipo !== 'admin') {
    // Ocultar elementos apenas para admin
    const adminElements = document.querySelectorAll('.admin-only');
    adminElements.forEach(element => {
      element.style.display = 'none';
    });
    
    // Ocultar cards de gerenciamento para usuários normais
    const cardFranquias = document.getElementById('cardFranquias');
    const cardVendas = document.getElementById('cardVendas');
    if (cardFranquias) cardFranquias.style.display = 'none';
    if (cardVendas) cardVendas.style.display = 'none';
  }
  
  // Adicionar event listeners para os menus dropdown
  document.querySelectorAll('.nav__menu-item > a').forEach(link => {
    const menuItem = link.parentElement;
    const submenu = menuItem.querySelector('.nav__submenu');
    
    if (submenu) {
      link.addEventListener('click', toggleDropdown);
    }
  });
  
  atualizarContadorCarrinho();
};
