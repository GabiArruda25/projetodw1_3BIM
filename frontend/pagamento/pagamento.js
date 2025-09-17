const API_BASE_URL = 'http://localhost:3001';
let dadosCompra = null;
let metodoPagamentoSelecionado = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarDadosCompra();
});

function carregarDadosCompra() {
    dadosCompra = JSON.parse(localStorage.getItem('dadosCompra'));
    
    if (!dadosCompra || !dadosCompra.itens || dadosCompra.itens.length === 0) {
        alert('Nenhum item encontrado no carrinho!');
        window.location.href = '../carrinho/carrinho.html';
        return;
    }
    
    renderizarResumo();
}

function renderizarResumo() {
    const itensPedido = document.getElementById('itensPedido');
    const totalPedido = document.getElementById('totalPedido');
    
    itensPedido.innerHTML = '';
    
    dadosCompra.itens.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'item-resumo';
        itemElement.innerHTML = `
            <div>
                <div class="item-nome">${item.nome}</div>
                <div class="item-quantidade">Qtd: ${item.quantidade}</div>
            </div>
            <div class="item-preco">R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}</div>
        `;
        itensPedido.appendChild(itemElement);
    });
    
    totalPedido.textContent = `R$ ${dadosCompra.total.toFixed(2).replace('.', ',')}`;
}

function selecionarPagamento(metodo) {
    // Remover seleção anterior
    document.querySelectorAll('.opcao-pagamento').forEach(opcao => {
        opcao.classList.remove('selecionada');
    });
    
    // Ocultar todas as áreas
    document.querySelectorAll('.area-pagamento').forEach(area => {
        area.style.display = 'none';
    });
    
    // Selecionar nova opção
    const opcaoSelecionada = document.querySelector(`input[value="${metodo}"]`).closest('.opcao-pagamento');
    opcaoSelecionada.classList.add('selecionada');
    
    // Marcar radio button
    document.getElementById(metodo).checked = true;
    
    // Mostrar área correspondente
    const area = document.getElementById(`area${metodo.charAt(0).toUpperCase() + metodo.slice(1)}`);
    area.style.display = 'block';
    
    metodoPagamentoSelecionado = metodo;
    
    // Se for PIX, gerar QR Code
    if (metodo === 'pix') {
        gerarQRCodePix();
    }
}

function gerarQRCodePix() {
    const qrCodeContainer = document.getElementById('qrCodePix');
    const valorPix = document.getElementById('valorPix');
    
    valorPix.textContent = `R$ ${dadosCompra.total.toFixed(2).replace('.', ',')}`;
    
    // Dados PIX para QR Code
    const pixData = {
        version: '01',
        initMethod: '12',
        merchantAccount: '0014BR.GOV.BCB.PIX',
        merchantCategory: '0000',
        transactionCurrency: '986',
        transactionAmount: dadosCompra.total.toFixed(2),
        countryCode: 'BR',
        merchantName: 'MILKMOO',
        merchantCity: 'CIDADE',
        pixKey: '44997350434',
        description: 'Pagamento MilkMoo'
    };
    
    // Gerar string PIX
    const pixString = gerarStringPix(pixData);
    
    // Gerar QR Code
    QRCode.toCanvas(qrCodeContainer, pixString, {
        width: 200,
        margin: 2,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, function (error) {
        if (error) {
            console.error('Erro ao gerar QR Code:', error);
            qrCodeContainer.innerHTML = '<p>Erro ao gerar QR Code</p>';
        }
    });
}

function gerarStringPix(data) {
    // Função simplificada para gerar string PIX
    // Em produção, use uma biblioteca específica para PIX
    const pixKey = `0014BR.GOV.BCB.PIX2536${data.pixKey.length.toString().padStart(2, '0')}${data.pixKey}`;
    const merchantName = `59${data.merchantName.length.toString().padStart(2, '0')}${data.merchantName}`;
    const merchantCity = `60${data.merchantCity.length.toString().padStart(2, '0')}${data.merchantCity}`;
    const amount = `54${data.transactionAmount.length.toString().padStart(2, '0')}${data.transactionAmount}`;
    
    return `00020126${pixKey.length.toString().padStart(2, '0')}${pixKey}52040000${amount}5802BR${merchantName}${merchantCity}62070503***6304`;
}

function copiarChavePix() {
    const chavePix = '44997350434';
    navigator.clipboard.writeText(chavePix).then(() => {
        alert('Chave PIX copiada para a área de transferência!');
    }).catch(() => {
        // Fallback para navegadores mais antigos
        const textArea = document.createElement('textarea');
        textArea.value = chavePix;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Chave PIX copiada para a área de transferência!');
    });
}

async function confirmarPagamentoPix() {
    try {
        const venda = await criarVenda('pix');
        if (venda) {
            alert('Pagamento PIX confirmado! Aguardando confirmação do banco.');
            finalizarCompra(venda.id);
        }
    } catch (error) {
        console.error('Erro ao confirmar pagamento PIX:', error);
        alert('Erro ao processar pagamento PIX. Tente novamente.');
    }
}

async function confirmarPagamentoDinheiro() {
    const endereco = document.getElementById('endereco').value;
    const trocoPara = document.getElementById('trocoPara').value;
    
    if (!endereco.trim()) {
        alert('Por favor, informe o endereço de entrega.');
        return;
    }
    
    try {
        const observacoes = `Endereço: ${endereco}${trocoPara ? ` | Troco para: R$ ${trocoPara}` : ''}`;
        const venda = await criarVenda('dinheiro', observacoes);
        if (venda) {
            alert('Pedido confirmado! Pagamento será realizado na entrega.');
            finalizarCompra(venda.id);
        }
    } catch (error) {
        console.error('Erro ao confirmar pagamento em dinheiro:', error);
        alert('Erro ao processar pedido. Tente novamente.');
    }
}

async function confirmarPagamentoCartao() {
    const numeroCartao = document.getElementById('numeroCartao').value;
    const validadeCartao = document.getElementById('validadeCartao').value;
    const cvvCartao = document.getElementById('cvvCartao').value;
    const nomeCartao = document.getElementById('nomeCartao').value;
    const tipoCartao = document.getElementById('tipoCartao').value;
    
    if (!numeroCartao || !validadeCartao || !cvvCartao || !nomeCartao) {
        alert('Por favor, preencha todos os campos do cartão.');
        return;
    }
    
    try {
        const observacoes = `Cartão ${tipoCartao} final ${numeroCartao.slice(-4)}`;
        const venda = await criarVenda('cartao', observacoes);
        if (venda) {
            alert('Pagamento com cartão aprovado!');
            finalizarCompra(venda.id);
        }
    } catch (error) {
        console.error('Erro ao confirmar pagamento com cartão:', error);
        alert('Erro ao processar pagamento com cartão. Tente novamente.');
    }
}

async function criarVenda(metodoPagamento, observacoes = '') {
    try {
        // Primeiro, criar a venda
        const vendaData = {
            id_pessoa: 1, // ID do cliente (pode ser obtido do login)
            id_franquia: 1, // ID da franquia
            data_venda: new Date().toISOString().split('T')[0],
            valor_total: dadosCompra.total,
            metodo_pagamento: metodoPagamento,
            status_venda: 'confirmada',
            observacoes: observacoes
        };
        
        const vendaResponse = await fetch(`${API_BASE_URL}/venda`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(vendaData)
        });
        
        if (!vendaResponse.ok) {
            throw new Error('Erro ao criar venda');
        }
        
        const venda = await vendaResponse.json();
        
        // Depois, criar os itens da venda
        for (const item of dadosCompra.itens) {
            const itemVendaData = {
                id_venda: venda.id_venda,
                id_produto: item.id,
                quantidade: item.quantidade,
                preco_unitario: item.preco,
                subtotal: item.preco * item.quantidade
            };
            
            await fetch(`${API_BASE_URL}/itemvenda`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(itemVendaData)
            });
        }
        
        return venda;
    } catch (error) {
        console.error('Erro ao criar venda:', error);
        throw error;
    }
}

function finalizarCompra(vendaId) {
    // Limpar carrinho
    localStorage.removeItem('carrinho');
    localStorage.removeItem('dadosCompra');
    
    // Redirecionar para página de sucesso ou menu
    alert(`Compra finalizada com sucesso! Número do pedido: ${vendaId}`);
    window.location.href = '../menu.html';
}

function voltarCarrinho() {
    window.location.href = '../carrinho/carrinho.html';
}

// Formatação de campos
document.addEventListener('DOMContentLoaded', () => {
    // Formatação do número do cartão
    const numeroCartao = document.getElementById('numeroCartao');
    if (numeroCartao) {
        numeroCartao.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
    }
    
    // Formatação da validade
    const validadeCartao = document.getElementById('validadeCartao');
    if (validadeCartao) {
        validadeCartao.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }
    
    // Formatação do CVV
    const cvvCartao = document.getElementById('cvvCartao');
    if (cvvCartao) {
        cvvCartao.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
});

