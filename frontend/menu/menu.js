// Configuração da API
const API_BASE_URL = 'http://localhost:3001';
let carrinhoRapido = [];
let produtos = [];
const messageContainer = document.getElementById('messageContainer');

// Carregar dados ao inicializar
document.addEventListener('DOMContentLoaded', () => {
    carregarProdutosDestaque();
    atualizarCarrinhoRapido();
});

// Função para mostrar mensagens
function mostrarMensagem(texto, tipo = 'info') {
    messageContainer.innerHTML = `<div class="message ${tipo}">${texto}</div>`;
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

// Carregar produtos em destaque
async function carregarProdutosDestaque() {
    try {
        const response = await fetch(`${API_BASE_URL}/produto`);
        
        if (response.ok) {
            produtos = await response.json();
            // Mostrar apenas os primeiros 6 produtos
            const produtosDestaque = produtos.slice(0, 6);
            renderizarProdutosDestaque(produtosDestaque);
        } else {
            throw new Error('Erro ao carregar produtos');
        }
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        mostrarMensagem('Erro ao carregar produtos', 'error');
    }
}

// Renderizar produtos em destaque
function renderizarProdutosDestaque(produtos) {
    const produtosGrid = document.getElementById('produtosDestaque');
    produtosGrid.innerHTML = '';
    
    produtos.forEach(produto => {
        const produtoCard = document.createElement('div');
        produtoCard.className = 'produto-card';
        produtoCard.innerHTML = `
            <h4>${produto.nome_produto}</h4>
            <p class="preco">R$ ${parseFloat(produto.preco_produto).toFixed(2)}</p>
            <button class="btn-add-produto" onclick="adicionarAoCarrinhoRapido(${produto.id_produto})">
                Adicionar
            </button>
        `;
        produtosGrid.appendChild(produtoCard);
    });
}

// Adicionar produto ao carrinho rápido
function adicionarAoCarrinhoRapido(produtoId) {
    const produto = produtos.find(p => p.id_produto === produtoId);
    if (!produto) return;
    
    const itemExistente = carrinhoRapido.find(item => item.id_produto === produtoId);
    
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinhoRapido.push({
            id_produto: produto.id_produto,
            nome_produto: produto.nome_produto,
            preco_produto: produto.preco_produto,
            quantidade: 1
        });
    }
    
    atualizarCarrinhoRapido();
    mostrarMensagem(`${produto.nome_produto} adicionado ao carrinho`, 'success');
}

// Remover produto do carrinho rápido
function removerDoCarrinhoRapido(produtoId) {
    carrinhoRapido = carrinhoRapido.filter(item => item.id_produto !== produtoId);
    atualizarCarrinhoRapido();
    mostrarMensagem('Item removido do carrinho', 'info');
}

// Atualizar quantidade no carrinho rápido
function atualizarQuantidadeRapida(produtoId, novaQuantidade) {
    const item = carrinhoRapido.find(item => item.id_produto === produtoId);
    if (item) {
        if (novaQuantidade <= 0) {
            removerDoCarrinhoRapido(produtoId);
        } else {
            item.quantidade = novaQuantidade;
            atualizarCarrinhoRapido();
        }
    }
}

// Atualizar exibição do carrinho rápido
function atualizarCarrinhoRapido() {
    const itensCarrinho = document.getElementById('itensCarrinho');
    const totalCarrinho = document.getElementById('totalCarrinho');
    
    itensCarrinho.innerHTML = '';
    let total = 0;
    
    if (carrinhoRapido.length === 0) {
        itensCarrinho.innerHTML = '<p style="text-align: center; color: #666;">Carrinho vazio</p>';
    } else {
        carrinhoRapido.forEach(item => {
            const subtotal = item.preco_produto * item.quantidade;
            total += subtotal;
            
            const itemDiv = document.createElement('div');
            itemDiv.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; border-bottom: 1px solid #eee;';
            itemDiv.innerHTML = `
                <div>
                    <strong>${item.nome_produto}</strong><br>
                    R$ ${parseFloat(item.preco_produto).toFixed(2)} x 
                    <input type="number" value="${item.quantidade}" min="1" 
                           onchange="atualizarQuantidadeRapida(${item.id_produto}, this.value)"
                           style="width: 50px; padding: 2px; margin: 0 5px;">
                    = R$ ${subtotal.toFixed(2)}
                </div>
                <button onclick="removerDoCarrinhoRapido(${item.id_produto})" 
                        style="background: #ef5350; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">
                    ×
                </button>
            `;
            itensCarrinho.appendChild(itemDiv);
        });
    }
    
    totalCarrinho.textContent = `Total: R$ ${total.toFixed(2)}`;
}

// Limpar carrinho rápido
function limparCarrinhoRapido() {
    carrinhoRapido = [];
    atualizarCarrinhoRapido();
    mostrarMensagem('Carrinho limpo', 'info');
}

// Finalizar venda rápida
async function finalizarVendaRapida() {
    if (carrinhoRapido.length === 0) {
        mostrarMensagem('Adicione produtos ao carrinho antes de finalizar a venda', 'error');
        return;
    }
    
    const total = carrinhoRapido.reduce((sum, item) => sum + (item.preco_produto * item.quantidade), 0);
    const hoje = new Date().toISOString().split('T')[0];
    
    const vendaData = {
        data_venda: hoje,
        valor_total: total,
        descricao_venda: 'Venda rápida via menu principal',
        pessoa_id_pessoa: null,
        franquia_id_franquia: null,
        itens: carrinhoRapido
    };

    try {
        const response = await fetch(`${API_BASE_URL}/venda`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(vendaData)
        });

        if (response.ok) {
            limparCarrinhoRapido();
            mostrarMensagem('Venda finalizada com sucesso!', 'success');
        } else {
            const error = await response.json();
            mostrarMensagem('Erro: ' + error.error, 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarMensagem('Erro ao finalizar venda', 'error');
    }
}

// Event listeners
document.getElementById('finalizarVendaRapida').addEventListener('click', finalizarVendaRapida);
document.getElementById('limparCarrinhoRapido').addEventListener('click', limparCarrinhoRapido);

// Adicionar efeitos visuais aos cards do menu
document.addEventListener('DOMContentLoaded', () => {
    const menuCards = document.querySelectorAll('.menu-card');
    
    menuCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});

