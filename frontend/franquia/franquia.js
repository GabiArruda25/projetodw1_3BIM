// Configuração da API
const API_BASE_URL = 'https://3001-i5wrpyyn9on5qz3fgegyz-9031ff5d.manusvm.computer';
let editandoId = null;
const messageContainer = document.getElementById('messageContainer');

// Carregar franquias ao inicializar
document.addEventListener('DOMContentLoaded', carregarFranquias);

// Função para mostrar mensagens
function mostrarMensagem(texto, tipo = 'info') {
    messageContainer.innerHTML = `<div class="message ${tipo}">${texto}</div>`;
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

async function carregarFranquias() {
    try {
        const response = await fetch(`${API_BASE_URL}/franquia`);
        
        if (response.ok) {
            const franquias = await response.json();
            renderizarTabelaFranquias(franquias);
        } else {
            throw new Error('Erro ao carregar franquias');
        }
    } catch (error) {
        console.error('Erro ao carregar franquias:', error);
        mostrarMensagem('Erro ao carregar franquias', 'error');
    }
}

function renderizarTabelaFranquias(franquias) {
    const tbody = document.querySelector('#franquiasTable tbody');
    tbody.innerHTML = '';
    
    franquias.forEach(franquia => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${franquia.id_franquia}</td>
            <td>${franquia.nome_franquia}</td>
            <td>${franquia.endereco_franquia || ''}</td>
            <td>${franquia.telefone_franquia || ''}</td>
            <td>${franquia.email_franquia || ''}</td>
            <td>${franquia.responsavel_franquia || ''}</td>
            <td class="actions">
                <button class="btn-edit" onclick="editarFranquia(${franquia.id_franquia})">Editar</button>
                <button class="btn-delete" onclick="deletarFranquia(${franquia.id_franquia})">Deletar</button>
            </td>
        `;
    });
}

document.getElementById('franquiaForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const franquiaData = {
        nome_franquia: formData.get('nome_franquia'),
        endereco_franquia: formData.get('endereco_franquia'),
        telefone_franquia: formData.get('telefone_franquia'),
        email_franquia: formData.get('email_franquia'),
        responsavel_franquia: formData.get('responsavel_franquia')
    };

    try {
        let response;
        if (editandoId) {
            response = await fetch(`${API_BASE_URL}/franquia/${editandoId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(franquiaData)
            });
        } else {
            response = await fetch(`${API_BASE_URL}/franquia`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(franquiaData)
            });
        }

        if (response.ok) {
            limparForm();
            carregarFranquias();
            mostrarMensagem(editandoId ? 'Franquia atualizada com sucesso!' : 'Franquia criada com sucesso!', 'success');
        } else {
            const error = await response.json();
            mostrarMensagem('Erro: ' + error.error, 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarMensagem('Erro ao salvar franquia', 'error');
    }
});

async function editarFranquia(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/franquia/${id}`);
        
        if (response.ok) {
            const franquia = await response.json();
            
            document.getElementById('nome_franquia').value = franquia.nome_franquia;
            document.getElementById('endereco_franquia').value = franquia.endereco_franquia || '';
            document.getElementById('telefone_franquia').value = franquia.telefone_franquia || '';
            document.getElementById('email_franquia').value = franquia.email_franquia || '';
            document.getElementById('responsavel_franquia').value = franquia.responsavel_franquia || '';
            
            editandoId = id;
            mostrarMensagem('Franquia carregada para edição', 'info');
        } else {
            throw new Error('Erro ao carregar franquia');
        }
    } catch (error) {
        console.error('Erro ao carregar franquia:', error);
        mostrarMensagem('Erro ao carregar franquia para edição', 'error');
    }
}

async function deletarFranquia(id) {
    if (confirm('Tem certeza que deseja deletar esta franquia?')) {
        try {
            const response = await fetch(`${API_BASE_URL}/franquia/${id}`, { 
                method: 'DELETE' 
            });
            
            if (response.ok) {
                carregarFranquias();
                mostrarMensagem('Franquia deletada com sucesso!', 'success');
            } else {
                mostrarMensagem('Erro ao deletar franquia', 'error');
            }
        } catch (error) {
            console.error('Erro:', error);
            mostrarMensagem('Erro ao deletar franquia', 'error');
        }
    }
}

function limparForm() {
    document.getElementById('franquiaForm').reset();
    editandoId = null;
    mostrarMensagem('Formulário limpo', 'info');
}

