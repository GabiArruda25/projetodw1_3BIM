// Configuração da API, IP e porta.
const API_BASE_URL = 'https://3001-i5wrpyyn9on5qz3fgegyz-9031ff5d.manusvm.computer';
let currentProductId = null;
let operacao = null;

// Elementos do DOM
const form = document.getElementById('produtoForm');
const searchId = document.getElementById('searchId');
const btnBuscar = document.getElementById('btnBuscar');
const btnIncluir = document.getElementById('btnIncluir');
const btnAlterar = document.getElementById('btnAlterar');
const btnExcluir = document.getElementById('btnExcluir');
const btnCancelar = document.getElementById('btnCancelar');
const btnSalvar = document.getElementById('btnSalvar');
const produtoTableBody = document.querySelector('#produtoTable tbody');

// Carregar lista de produtos ao inicializar
document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();
});

// Event Listeners
btnBuscar.addEventListener('click', buscarProduto);
btnIncluir.addEventListener('click', incluirProduto);
btnAlterar.addEventListener('click', alterarProduto);
btnExcluir.addEventListener('click', excluirProduto);
btnCancelar.addEventListener('click', cancelarOperacao);
btnSalvar.addEventListener('click', salvarOperacao);

// Event listener para preview de imagem
document.getElementById('imagem_produto').addEventListener('change', function(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('preview_imagem');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview do produto">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '<div class="no-image">Nenhuma imagem selecionada</div>';
    }
});

mostrarBotoes(true, false, false, false, false, false);
bloquearCampos(false);

// Função para mostrar mensagens
function mostrarMensagem(texto, tipo = 'info') {
    // Criar elemento de mensagem se não existir
    let messageContainer = document.getElementById('messageContainer');
    if (!messageContainer) {
        messageContainer = document.createElement('div');
        messageContainer.id = 'messageContainer';
        document.querySelector('main').insertBefore(messageContainer, document.querySelector('.form-section'));
    }
    
    messageContainer.innerHTML = `<div class="message ${tipo}">${texto}</div>`;
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

function bloquearCampos(bloquearPrimeiro) {
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach((input, index) => {
        if (index === 0) {
            input.disabled = bloquearPrimeiro;
        } else {
            input.disabled = !bloquearPrimeiro;
        }
    });
}
// Função para limpar formulário
function limparFormulario() {
    form.reset();
    document.getElementById('preview_imagem').innerHTML = '<div class="no-image">Nenhuma imagem selecionada</div>';
    currentProductId = null;
}

function mostrarBotoes(btBuscar, btIncluir, btAlterar, btExcluir, btSalvar, btCancelar) {
    btnBuscar.style.display = btBuscar ? 'inline-block' : 'none';
    btnIncluir.style.display = btIncluir ? 'inline-block' : 'none';
    btnAlterar.style.display = btAlterar ? 'inline-block' : 'none';
    btnExcluir.style.display = btExcluir ? 'inline-block' : 'none';
    btnSalvar.style.display = btSalvar ? 'inline-block' : 'none';
    btnCancelar.style.display = btCancelar ? 'inline-block' : 'none';
}

// Função para formatar preço
function formatarPreco(preco) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(preco);
}

// Função para carregar produtos
async function carregarProdutos() {
    try {
        const response = await fetch(`${API_BASE_URL}/produto`);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const produtos = await response.json();
        exibirProdutos(produtos);
        
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        mostrarMensagem('Erro ao carregar lista de produtos', 'error');
    }
}

// Função para exibir produtos na tabela
function exibirProdutos(produtos) {
    produtoTableBody.innerHTML = '';
    
    produtos.forEach(produto => {
        const row = document.createElement('tr');
        
        // Criar célula de imagem
        const imagemCell = produto.imagem_url ? 
            `<img src="${produto.imagem_url}" alt="${produto.nome_produto}" class="produto-image">` :
            `<div class="no-image-table">Sem imagem</div>`;
        
        row.innerHTML = `
            <td>${produto.id_produto}</td>
            <td>${imagemCell}</td>
            <td>${produto.nome_produto}</td>
            <td>${produto.categoria}</td>
            <td>${formatarPreco(produto.preco)}</td>
            <td>${produto.ativo ? 'Sim' : 'Não'}</td>
            <td>
                <button class="btn-secondary" onclick="editarProduto(${produto.id_produto})">Editar</button>
                <button class="btn-danger" onclick="removerProduto(${produto.id_produto})">Remover</button>
            </td>
        `;
        produtoTableBody.appendChild(row);
    });
}

// Função para buscar produto por ID
async function buscarProduto() {
    const id = searchId.value.trim();
    
    if (!id) {
        mostrarMensagem('Digite um ID para buscar', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/produto/${id}`);
        
        if (response.status === 404) {
            mostrarMensagem('Produto não encontrado. Deseja inserir um novo produto?', 'warning');
            mostrarBotaoInserir();
            return;
        }
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const produto = await response.json();
        preencherFormulario(produto);
        currentProductId = produto.id_produto;
        
        mostrarBotoes(true, false, true, true, false, true);
        bloquearCampos(true);
        
        mostrarMensagem('Produto encontrado!', 'success');
        
    } catch (error) {
        console.error('Erro ao buscar produto:', error);
        mostrarMensagem('Erro ao buscar produto', 'error');
    }
}

// Função para preencher formulário com dados do produto
function preencherFormulario(produto) {
    document.getElementById('nome_produto').value = produto.nome_produto || '';
    document.getElementById('descricao_produto').value = produto.descricao || '';
    document.getElementById('preco_produto').value = produto.preco || '';
    document.getElementById('categoria_produto').value = produto.categoria || '';
    document.getElementById('disponivel_produto').value = produto.ativo ? 'true' : 'false';
    
    // Mostrar imagem atual se existir
    const preview = document.getElementById('preview_imagem');
    if (produto.imagem_url) {
        preview.innerHTML = `<img src="${produto.imagem_url}" alt="Imagem do produto">`;
    } else {
        preview.innerHTML = '<div class="no-image">Nenhuma imagem cadastrada</div>';
    }
}

// Função para mostrar botão de inserir quando produto não é encontrado
function mostrarBotaoInserir() {
    mostrarBotoes(true, true, false, false, false, true);
    bloquearCampos(false);
    limparFormulario();
    operacao = 'incluir';
    currentProductId = null;
}

// Função para incluir novo produto
function incluirProduto() {
    operacao = 'incluir';
    limparFormulario();
    mostrarBotoes(false, false, false, false, true, true);
    bloquearCampos(false);
    mostrarMensagem('Preencha os dados do novo produto', 'info');
}

// Função para alterar produto
function alterarProduto() {
    if (!currentProductId) {
        mostrarMensagem('Busque um produto primeiro', 'error');
        return;
    }
    
    operacao = 'alterar';
    mostrarBotoes(false, false, false, false, true, true);
    bloquearCampos(true);
    mostrarMensagem('Altere os dados do produto', 'info');
}

// Função para excluir produto
async function excluirProduto() {
    if (!currentProductId) {
        mostrarMensagem('Busque um produto primeiro', 'error');
        return;
    }
    
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/produto/${currentProductId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        mostrarMensagem('Produto excluído com sucesso!', 'success');
        cancelarOperacao();
        carregarProdutos();
        
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        mostrarMensagem('Erro ao excluir produto', 'error');
    }
}

// Função para cancelar operação
function cancelarOperacao() {
    operacao = null;
    currentProductId = null;
    limparFormulario();
    mostrarBotoes(true, false, false, false, false, false);
    bloquearCampos(false);
    searchId.value = '';
}

// Função para salvar operação
async function salvarOperacao() {
    if (!validarFormulario()) {
        return;
    }
    
    const formData = new FormData();
    
    // Adicionar dados do produto
    formData.append('nome_produto', document.getElementById('nome_produto').value);
    formData.append('descricao', document.getElementById('descricao_produto').value);
    formData.append('preco', document.getElementById('preco_produto').value);
    formData.append('categoria', document.getElementById('categoria_produto').value);
    formData.append('ativo', document.getElementById('disponivel_produto').value === 'true');
    
    // Adicionar imagem se foi selecionada
    const imagemInput = document.getElementById('imagem_produto');
    if (imagemInput.files[0]) {
        formData.append('imagem', imagemInput.files[0]);
    }
    
    try {
        let response;
        
        if (operacao === 'incluir') {
            response = await fetch(`${API_BASE_URL}/produto`, {
                method: 'POST',
                body: formData
            });
        } else if (operacao === 'alterar') {
            response = await fetch(`${API_BASE_URL}/produto/${currentProductId}`, {
                method: 'PUT',
                body: formData
            });
        }
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Erro HTTP: ${response.status}`);
        }
        
        const resultado = await response.json();
        
        mostrarMensagem(
            operacao === 'incluir' ? 'Produto incluído com sucesso!' : 'Produto alterado com sucesso!',
            'success'
        );
        
        cancelarOperacao();
        carregarProdutos();
        
    } catch (error) {
        console.error('Erro ao salvar produto:', error);
        mostrarMensagem(error.message || 'Erro ao salvar produto', 'error');
    }
}

// Função para validar formulário
function validarFormulario() {
    const nome = document.getElementById('nome_produto').value.trim();
    const preco = document.getElementById('preco_produto').value;
    const categoria = document.getElementById('categoria_produto').value;
    
    if (!nome) {
        mostrarMensagem('Nome do produto é obrigatório', 'error');
        return false;
    }
    
    if (!preco || parseFloat(preco) <= 0) {
        mostrarMensagem('Preço deve ser maior que zero', 'error');
        return false;
    }
    
    if (!categoria) {
        mostrarMensagem('Categoria é obrigatória', 'error');
        return false;
    }
    
    return true;
}

// Função para coletar dados do formulário
function coletarDadosFormulario() {
    return {
        nome_produto: document.getElementById('nome_produto').value.trim(),
        descricao_produto: document.getElementById('descricao_produto').value.trim(),
        preco_produto: parseFloat(document.getElementById('preco_produto').value),
        categoria_produto: document.getElementById('categoria_produto').value,
        disponivel_produto: document.getElementById('disponivel_produto').value === 'true'
    };
}

// Função para editar produto (chamada da tabela)
async function editarProduto(id) {
    searchId.value = id;
    await buscarProduto();
}

// Função para remover produto (chamada da tabela)
async function removerProduto(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/produto/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        mostrarMensagem('Produto excluído com sucesso!', 'success');
        carregarProdutos();
        
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        mostrarMensagem('Erro ao excluir produto', 'error');
    }
}

