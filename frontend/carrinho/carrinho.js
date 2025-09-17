// Gerenciamento do carrinho
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarCarrinho();
});

function carregarCarrinho() {
    const carrinhoItens = document.getElementById('carrinhoItens');
    const carrinhoVazio = document.getElementById('carrinhoVazio');
    const carrinhoResumo = document.getElementById('carrinhoResumo');
    
    if (carrinho.length === 0) {
        carrinhoVazio.style.display = 'block';
        carrinhoItens.style.display = 'none';
        carrinhoResumo.style.display = 'none';
        return;
    }
    
    carrinhoVazio.style.display = 'none';
    carrinhoItens.style.display = 'block';
    carrinhoResumo.style.display = 'block';
    
    renderizarItens();
    atualizarResumo();
}

function renderizarItens() {
    const carrinhoItens = document.getElementById('carrinhoItens');
    carrinhoItens.innerHTML = '';
    
    carrinho.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'carrinho-item';
        itemElement.innerHTML = `
            <div class="item-info">
                <div class="item-nome">${item.nome}</div>
                <div class="item-preco">R$ ${item.preco.toFixed(2).replace('.', ',')}</div>
            </div>
            <div class="item-controles">
                <div class="quantidade-controle">
                    <button class="btn-quantidade" onclick="alterarQuantidade(${item.id}, ${item.quantidade - 1})">-</button>
                    <input type="number" class="quantidade-input" value="${item.quantidade}" 
                           onchange="alterarQuantidade(${item.id}, this.value)" min="1">
                    <button class="btn-quantidade" onclick="alterarQuantidade(${item.id}, ${item.quantidade + 1})">+</button>
                </div>
                <button class="btn-remover" onclick="removerItem(${item.id})">Remover</button>
            </div>
        `;
        carrinhoItens.appendChild(itemElement);
    });
}

function alterarQuantidade(produtoId, novaQuantidade) {
    novaQuantidade = parseInt(novaQuantidade);
    
    if (novaQuantidade <= 0) {
        removerItem(produtoId);
        return;
    }
    
    const item = carrinho.find(item => item.id === produtoId);
    if (item) {
        item.quantidade = novaQuantidade;
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        carregarCarrinho();
    }
}

function removerItem(produtoId) {
    carrinho = carrinho.filter(item => item.id !== produtoId);
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    carregarCarrinho();
}

function atualizarResumo() {
    const subtotal = carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
    const total = subtotal; // Aqui pode adicionar taxas, descontos, etc.
    
    document.getElementById('subtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('total').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

function limparCarrinho() {
    if (confirm('Tem certeza que deseja limpar o carrinho?')) {
        carrinho = [];
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        carregarCarrinho();
    }
}

function finalizarCompra() {
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    
    // Salvar dados da compra para a página de pagamento
    localStorage.setItem('dadosCompra', JSON.stringify({
        itens: carrinho,
        total: carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0)
    }));
    
    // Redirecionar para página de pagamento
    window.location.href = '../pagamento/pagamento.html';
}

function voltarMenu() {
    window.location.href = '../menu.html';
}

