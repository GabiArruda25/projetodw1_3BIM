const API_BASE_URL = 'http://localhost:3001';
let vendas = [];
let vendasFiltradas = [];
const messageContainer = document.getElementById('messageContainer');

// Carregar vendas ao inicializar
document.addEventListener('DOMContentLoaded', () => {
    carregarVendas();
});

// Função para mostrar mensagens
function mostrarMensagem(texto, tipo = 'info') {
    messageContainer.innerHTML = `<div class="message ${tipo}">${texto}</div>`;
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

async function carregarVendas() {
    try {
        const response = await fetch(`${API_BASE_URL}/venda`);
        
        if (response.ok) {
            vendas = await response.json();
            vendasFiltradas = [...vendas];
            renderizarVendas(vendasFiltradas);
            atualizarEstatisticas(vendasFiltradas);
        } else {
            throw new Error('Erro ao carregar vendas');
        }
    } catch (error) {
        console.error('Erro ao carregar vendas:', error);
        mostrarMensagem('Erro ao carregar vendas', 'error');
    }
}

function renderizarVendas(vendasParaRenderizar) {
    const tbody = document.querySelector('#vendasTable tbody');
    tbody.innerHTML = '';
    
    if (vendasParaRenderizar.length === 0) {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td colspan="7" style="text-align: center; padding: 2rem; color: #666;">
                Nenhuma venda encontrada
            </td>
        `;
        return;
    }
    
    vendasParaRenderizar.forEach(venda => {
        const row = tbody.insertRow();
        const dataFormatada = new Date(venda.data_venda).toLocaleDateString('pt-BR');
        const valorFormatado = `R$ ${parseFloat(venda.valor_total || 0).toFixed(2).replace('.', ',')}`;
        
        row.innerHTML = `
            <td>${venda.id_venda}</td>
            <td>${dataFormatada}</td>
            <td>${venda.nome_cliente || 'Cliente'}</td>
            <td>${valorFormatado}</td>
            <td>${formatarMetodoPagamento(venda.metodo_pagamento)}</td>
            <td><span class="status-badge status-${venda.status_venda}">${formatarStatus(venda.status_venda)}</span></td>
            <td class="actions">
                <button class="btn-view" onclick="verDetalhes(${venda.id_venda})">Ver Detalhes</button>
            </td>
        `;
    });
}

function formatarMetodoPagamento(metodo) {
    const metodos = {
        'pix': '📱 PIX',
        'dinheiro': '💵 Dinheiro',
        'cartao': '💳 Cartão'
    };
    return metodos[metodo] || metodo;
}

function formatarStatus(status) {
    const statusMap = {
        'confirmada': 'Confirmada',
        'entregue': 'Entregue',
        'cancelada': 'Cancelada'
    };
    return statusMap[status] || status;
}

function atualizarEstatisticas(vendasParaCalcular) {
    const totalVendas = vendasParaCalcular.length;
    const valorTotal = vendasParaCalcular.reduce((total, venda) => {
        return total + parseFloat(venda.valor_total || 0);
    }, 0);
    
    document.getElementById('totalVendas').textContent = totalVendas;
    document.getElementById('valorTotalVendas').textContent = `R$ ${valorTotal.toFixed(2).replace('.', ',')}`;
}

function filtrarVendas() {
    const filtroData = document.getElementById('filtroData').value;
    const filtroMetodo = document.getElementById('filtroMetodo').value;
    const filtroStatus = document.getElementById('filtroStatus').value;
    
    vendasFiltradas = vendas.filter(venda => {
        let passaFiltro = true;
        
        // Filtro por data
        if (filtroData) {
            const dataVenda = new Date(venda.data_venda).toISOString().split('T')[0];
            passaFiltro = passaFiltro && (dataVenda === filtroData);
        }
        
        // Filtro por método de pagamento
        if (filtroMetodo) {
            passaFiltro = passaFiltro && (venda.metodo_pagamento === filtroMetodo);
        }
        
        // Filtro por status
        if (filtroStatus) {
            passaFiltro = passaFiltro && (venda.status_venda === filtroStatus);
        }
        
        return passaFiltro;
    });
    
    renderizarVendas(vendasFiltradas);
    atualizarEstatisticas(vendasFiltradas);
}

function limparFiltros() {
    document.getElementById('filtroData').value = '';
    document.getElementById('filtroMetodo').value = '';
    document.getElementById('filtroStatus').value = '';
    
    vendasFiltradas = [...vendas];
    renderizarVendas(vendasFiltradas);
    atualizarEstatisticas(vendasFiltradas);
}

async function verDetalhes(vendaId) {
    try {
        // Buscar detalhes da venda
        const vendaResponse = await fetch(`${API_BASE_URL}/venda/${vendaId}`);
        const venda = await vendaResponse.json();
        
        // Buscar itens da venda
        const itensResponse = await fetch(`${API_BASE_URL}/itemvenda/venda/${vendaId}`);
        const itens = await itensResponse.json();
        
        mostrarModalDetalhes(venda, itens);
    } catch (error) {
        console.error('Erro ao carregar detalhes da venda:', error);
        mostrarMensagem('Erro ao carregar detalhes da venda', 'error');
    }
}

function mostrarModalDetalhes(venda, itens) {
    const modal = document.getElementById('modalDetalhes');
    const modalBody = document.getElementById('modalBody');
    
    const dataFormatada = new Date(venda.data_venda).toLocaleDateString('pt-BR');
    const valorFormatado = `R$ ${parseFloat(venda.valor_total || 0).toFixed(2).replace('.', ',')}`;
    
    let itensHtml = '';
    if (itens && itens.length > 0) {
        itensHtml = `
            <h4>Itens da Venda:</h4>
            <table class="detalhes-table">
                <thead>
                    <tr>
                        <th>Produto</th>
                        <th>Quantidade</th>
                        <th>Preço Unitário</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${itens.map(item => `
                        <tr>
                            <td>${item.nome_produto || 'Produto'}</td>
                            <td>${item.quantidade}</td>
                            <td>R$ ${parseFloat(item.preco_unitario || 0).toFixed(2).replace('.', ',')}</td>
                            <td>R$ ${parseFloat(item.subtotal || 0).toFixed(2).replace('.', ',')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    modalBody.innerHTML = `
        <div class="detalhes-venda">
            <div class="detalhe-item">
                <strong>ID da Venda:</strong> ${venda.id_venda}
            </div>
            <div class="detalhe-item">
                <strong>Data:</strong> ${dataFormatada}
            </div>
            <div class="detalhe-item">
                <strong>Cliente:</strong> ${venda.nome_cliente || 'Cliente'}
            </div>
            <div class="detalhe-item">
                <strong>Valor Total:</strong> ${valorFormatado}
            </div>
            <div class="detalhe-item">
                <strong>Método de Pagamento:</strong> ${formatarMetodoPagamento(venda.metodo_pagamento)}
            </div>
            <div class="detalhe-item">
                <strong>Status:</strong> <span class="status-badge status-${venda.status_venda}">${formatarStatus(venda.status_venda)}</span>
            </div>
            ${venda.observacoes ? `
                <div class="detalhe-item">
                    <strong>Observações:</strong> ${venda.observacoes}
                </div>
            ` : ''}
            ${itensHtml}
        </div>
    `;
    
    modal.style.display = 'block';
}

function fecharModal() {
    document.getElementById('modalDetalhes').style.display = 'none';
}

function voltarMenu() {
    window.location.href = '../menu.html';
}

// Fechar modal ao clicar fora dele
window.onclick = function(event) {
    const modal = document.getElementById('modalDetalhes');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

