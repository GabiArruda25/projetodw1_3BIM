// Configuração da API, IP e porta.
const API_BASE_URL = 'http://localhost:3001';
let currentPersonId = null;
let operacao = null;

// Elementos do DOM
const form = document.getElementById('pessoaForm');
const searchId = document.getElementById('searchId');
const btnBuscar = document.getElementById('btnBuscar');
const btnIncluir = document.getElementById('btnIncluir');
const btnAlterar = document.getElementById('btnAlterar');
const btnExcluir = document.getElementById('btnExcluir');
const btnCancelar = document.getElementById('btnCancelar');
const btnSalvar = document.getElementById('btnSalvar');
const pessoasTableBody = document.getElementById('pessoasTableBody');
const messageContainer = document.getElementById('messageContainer');

// Carregar lista de pessoas ao inicializar
document.addEventListener('DOMContentLoaded', () => {
    carregarPessoas();
});

// Event Listeners
btnBuscar.addEventListener('click', buscarPessoa);
btnIncluir.addEventListener('click', incluirPessoa);
btnAlterar.addEventListener('click', alterarPessoa);
btnExcluir.addEventListener('click', excluirPessoa);
btnCancelar.addEventListener('click', cancelarOperacao);
btnSalvar.addEventListener('click', salvarOperacao);

mostrarBotoes(true, false, false, false, false, false);// mostrarBotoes(btBuscar, btIncluir, btAlterar, btExcluir, btSalvar, btCancelar)
bloquearCampos(false);//libera pk e bloqueia os demais campos

// Função para mostrar mensagens
function mostrarMensagem(texto, tipo = 'info') {
    messageContainer.innerHTML = `<div class="message ${tipo}">${texto}</div>`;
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

function bloquearCampos(bloquearPrimeiro) {
    const inputs = document.querySelectorAll('input, select,checkbox'); // Seleciona todos os inputs e selects do DOCUMENTO
    inputs.forEach((input, index) => {
        // console.log(`Input ${index}: ${input.name}, disabled: ${input.disabled}`);
        if (index === 0) {
            // Primeiro elemento - bloqueia se bloquearPrimeiro for true, libera se for false
            input.disabled = bloquearPrimeiro;
        } else {
            // Demais elementos - bloqueia se bloquearPrimeiro for false, libera se for true
            input.disabled = !bloquearPrimeiro;
        }
    });
}

// Função para limpar formulário
function limparFormulario() {
    form.reset();
    currentPersonId = null;
    document.getElementById('checkboxFuncionario').checked = false;
    document.getElementById('checkboxAvaliador').checked = false;
    document.getElementById('checkboxAvaliado').checked = false;
}

// Função para mostrar/ocultar botões
function mostrarBotoes(btBuscar, btIncluir, btAlterar, btExcluir, btSalvar, btCancelar) {
    btnBuscar.style.display = btBuscar ? 'inline-block' : 'none';
    btnIncluir.style.display = btIncluir ? 'inline-block' : 'none';
    btnAlterar.style.display = btAlterar ? 'inline-block' : 'none';
    btnExcluir.style.display = btExcluir ? 'inline-block' : 'none';
    btnSalvar.style.display = btSalvar ? 'inline-block' : 'none';
    btnCancelar.style.display = btCancelar ? 'inline-block' : 'none';
}

// Função para formatar data
function formatarData(dataString) {
    if (!dataString) return '';
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR');
}

function converterDataParaISO(dataString) {
    if (!dataString) return null;
    return new Date(dataString).toISOString();
}

async function obterFuncionario(pessoaId) {
    try {
        const response = await fetch(`${API_BASE_URL}/funcionario/${pessoaId}`);

        if (response.status === 404) {
            return { ehFuncionario: false };
        }

        if (response.status === 200) {
            const funcionarioData = await response.json();
            return {
                ehFuncionario: true,
                mnemonico: funcionarioData.mnemonico_funcionario,
                departamento: funcionarioData.departamento_funcionario
            };
        }

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Erro na requisição:', errorData.error);
            return { ehFuncionario: false };
        }

    } catch (error) {
        console.error('Erro ao verificar se é funcionário:', error);
        return { ehFuncionario: false };
    }
}

// Função para buscar pessoa por ID
async function buscarPessoa() {
    const id = searchId.value;

    if (!id) {
        mostrarMensagem('Por favor, digite um ID para buscar', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/pessoa/${id}`);

        if (response.status === 404) {
            mostrarMensagem('Pessoa não encontrada', 'error');
            limparFormulario();
            return;
        }

        if (response.ok) {
            const pessoa = await response.json();
            preencherFormulario(pessoa);
            mostrarBotoes(false, false, true, true, false, true);
            bloquearCampos(true);
            mostrarMensagem('Pessoa encontrada', 'success');
        } else {
            throw new Error('Erro ao buscar pessoa');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarMensagem('Erro ao buscar pessoa', 'error');
    }

    // Verifica se a pessoa é funcionário
    const oFuncionario = await obterFuncionario(id);

    if (oFuncionario.ehFuncionario) {
        // alert('É funcionário: ' + oFuncionario.ehFuncionario + ' - ' + oFuncionario.mnemonico + ' - ' + oFuncionario.departamento);
        document.getElementById('checkboxFuncionario').checked = true;
        document.getElementById('mnemonicoFuncionario').value = oFuncionario.mnemonico;
        document.getElementById('departamentoFuncionario').value = oFuncionario.departamento;
    } else {
        // Não é funcionário
        document.getElementById('checkboxFuncionario').checked = false;
        document.getElementById('mnemonicoFuncionario').value = '';
        document.getElementById('departamentoFuncionario').value = '';
    }

    //Verifica se a pessoa é avaliador
    try {
        const responseAvaliador = await fetch(`${API_BASE_URL}/avaliador/${id}`);

        if (responseAvaliador.status === 404) {
            document.getElementById('checkboxAvaliador').checked = false;
        } else if (responseAvaliador.status === 200) {
            document.getElementById('checkboxAvaliador').checked = true;
        }
    } catch (error) {
        console.error('Erro ao verificar se é avaliador:', error);
        document.getElementById('checkboxAvaliador').checked = false;
    }

    //Verifica se a pessoa é avaliado
    try {
        const responseAvaliado = await fetch(`${API_BASE_URL}/avaliado/${id}`);

        if (responseAvaliado.status === 404) {
            document.getElementById('checkboxAvaliado').checked = false;
        } else if (responseAvaliado.status === 200) {
            document.getElementById('checkboxAvaliado').checked = true;
        }
    } catch (error) {
        console.error('Erro ao verificar se é avaliado:', error);
        document.getElementById('checkboxAvaliado').checked = false;
    }
}

// Função para preencher formulário com dados da pessoa
function preencherFormulario(pessoa) {
    currentPersonId = pessoa.id_pessoa;
    searchId.value = pessoa.id_pessoa;
    document.getElementById('nome_pessoa').value = pessoa.nome_pessoa || '';
    document.getElementById('email_pessoa').value = pessoa.email_pessoa || '';
    document.getElementById('senha_pessoa').value = pessoa.senha_pessoa || '';
    document.getElementById('primeiro_acesso_pessoa').value = pessoa.primeiro_acesso_pessoa ? 'true' : 'false';
    document.getElementById('data_nascimento').value = pessoa.data_nascimento ? pessoa.data_nascimento.split('T')[0] : '';
    document.getElementById('telefone_pessoa').value = pessoa.telefone_pessoa || '';
    document.getElementById('cpf_pessoa').value = pessoa.cpf_pessoa || '';
    document.getElementById('endereco_pessoa').value = pessoa.endereco_pessoa || '';
}

// Função para incluir pessoa
async function incluirPessoa() {
    operacao = 'incluir';
    limparFormulario();
    mostrarBotoes(false, false, false, false, true, true);
    bloquearCampos(true);
    document.getElementById('nome_pessoa').focus();
    mostrarMensagem('Modo inclusão ativado', 'info');
}

// Função para alterar pessoa
async function alterarPessoa() {
    if (!currentPersonId) {
        mostrarMensagem('Selecione uma pessoa para alterar', 'error');
        return;
    }
    operacao = 'alterar';
    mostrarBotoes(false, false, false, false, true, true);
    bloquearCampos(true);
    document.getElementById('nome_pessoa').focus();
    mostrarMensagem('Modo alteração ativado', 'info');
}

// Função para excluir pessoa
async function excluirPessoa() {
    if (!currentPersonId) {
        mostrarMensagem('Selecione uma pessoa para excluir', 'error');
        return;
    }
    operacao = 'excluir';
    mostrarBotoes(false, false, false, false, true, true);
    mostrarMensagem('Confirme a exclusão clicando em Salvar', 'info');
}

// Função para salvar operação
async function salvarOperacao() {
    const formData = new FormData(form);
    
    const pessoa = {
        id_pessoa: currentPersonId,
        nome_pessoa: formData.get('nome_pessoa'),
        email_pessoa: formData.get('email_pessoa'),
        senha_pessoa: formData.get('senha_pessoa'),
        primeiro_acesso_pessoa: formData.get('primeiro_acesso_pessoa') === 'true',
        data_nascimento: formData.get('data_nascimento') || null,
        telefone_pessoa: formData.get('telefone_pessoa') || null,
        cpf_pessoa: formData.get('cpf_pessoa') || null,
        endereco_pessoa: formData.get('endereco_pessoa') || null
    };

    let funcionario = null;
    if (document.getElementById('checkboxFuncionario').checked) {
        funcionario = {
            pessoa_id_pessoa: pessoa.id_pessoa,
            mnemonico_funcionario: document.getElementById('mnemonicoFuncionario').value,
            departamento_funcionario: document.getElementById('departamentoFuncionario').value
        };
    }

    // é avaliador
    let ehAvaliador = document.getElementById('checkboxAvaliador').checked; //true ou false

    // é avaliado
    let ehAvaliado = document.getElementById('checkboxAvaliado').checked; //true ou false

    let responseFuncionario = null;
    let responsePessoa = null;
    try {
        if (operacao === 'incluir') {
            responseFuncionario = await fetch(`${API_BASE_URL}/pessoa`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(pessoa)
            });
            responsePessoa = responseFuncionario;
            if (document.getElementById('checkboxFuncionario').checked) {
                responseFuncionario = await fetch(`${API_BASE_URL}/funcionario`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(funcionario)
                });
            }
            let responseAvaliador = null;
            if (ehAvaliador) {
                const avaliador = {
                    pessoa_id_pessoa: pessoa.id_pessoa
                };
                responseAvaliador = await fetch(`${API_BASE_URL}/avaliador`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(avaliador)
                });
            }

            let responseAvaliado = null;
            if (ehAvaliado) {
                const avaliado = {
                    pessoa_id_pessoa: pessoa.id_pessoa
                };
                responseAvaliado = await fetch(`${API_BASE_URL}/avaliado`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(avaliado)
                });
            }

        } else if (operacao === 'alterar') {
            responseFuncionario = await fetch(`${API_BASE_URL}/pessoa/${currentPersonId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(pessoa)
            });
            responsePessoa = responseFuncionario;

            if (ehAvaliador) {
                //se DEIXOU de ser avaliador, excluir da tabela avaliador
                const caminhoRota = `${API_BASE_URL}/avaliador/${currentPersonId}`;

                let respObterAvaliador = await fetch(caminhoRota);
                //    console.log('Resposta ao obter avaliador ao alterar pessoa: ' + respObterAvaliador.status);
                let avaliador = null;
                if (respObterAvaliador.status === 404) {
                    //incluir avaliador
                    avaliador = {
                        pessoa_id_pessoa: pessoa.id_pessoa
                    }
                };
                
                respObterAvaliador = await fetch(`${API_BASE_URL}/avaliador`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(avaliador)
                });
            } else {
                //se DEIXOU de ser avaliador, excluir da tabela avaliador
                const caminhoRota = `${API_BASE_URL}/avaliador/${currentPersonId}`;
                let respObterAvaliador = await fetch(caminhoRota);
                // console.log('Resposta ao obter avaliador para exclusão: ' + respObterAvaliador.status);
                if (respObterAvaliador.status === 200) {
                    //existe, pode excluir
                    respObterAvaliador = await fetch(caminhoRota, {
                        method: 'DELETE'
                    });
                }
            }

             if (ehAvaliado) {
                //se DEIXOU de ser avaliado, excluir da tabela avaliado
                const caminhoRota = `${API_BASE_URL}/avaliado/${currentPersonId}`;

                let respObterAvaliado = await fetch(caminhoRota);
                //    console.log('Resposta ao obter avaliado ao alterar pessoa: ' + respObterAvaliado.status);
                let avaliado = null;
                if (respObterAvaliado.status === 404) {
                    //incluir avaliado
                    avaliado = {
                        pessoa_id_pessoa: pessoa.id_pessoa
                    }
                };
                respObterAvaliado = await fetch(`${API_BASE_URL}/avaliado`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(avaliado)
                });
            } else {
                //se DEIXOU de ser avaliado, excluir da tabela avaliado
                const caminhoRota = `${API_BASE_URL}/avaliado/${currentPersonId}`;
                let respObterAvaliado = await fetch(caminhoRota);
                // console.log('Resposta ao obter avaliado para exclusão: ' + respObterAvaliado.status);
                if (respObterAvaliado.status === 200) {
                    //existe, pode excluir
                    respObterAvaliado = await fetch(caminhoRota, {
                        method: 'DELETE'
                    });
                }
            }


            if (document.getElementById('checkboxFuncionario').checked) {
                //   console.log('Vai alterar funcionário: ' + JSON.stringify(funcionario));
                const caminhoRota = `${API_BASE_URL}/funcionario/${currentPersonId}`;
                //console.log('Caminho da rota para funcionário: ' + caminhoRota);
                //obter o funcionário para ver se existe
                const respObterFuncionario = await fetch(caminhoRota);
                if (respObterFuncionario.status === 404) {
                    //incluir funcionário
                    responseFuncionario = await fetch(`${API_BASE_URL}/funcionario`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(funcionario)
                    });
                } else {
                    //alterar funcionário
                    responseFuncionario = await fetch(caminhoRota, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(funcionario)
                    });
                }
            } else {
                //se DEIXOU de ser funcionário, excluir da tabela funcionário
                const caminhoRota = `${API_BASE_URL}/funcionario/${currentPersonId}`;
                const respObterFuncionario = await fetch(caminhoRota);
                //    console.log('Resposta ao obter funcionário para exclusão: ' + respObterFuncionario.status);
                if (respObterFuncionario.status === 200) {
                    //existe, pode excluir
                    responseFuncionario = await fetch(caminhoRota, {
                        method: 'DELETE'
                    });
                }
            }
        } else if (operacao === 'excluir') {
            //se é avaliador, excluir da tabela avaliador primeiro
            let responseAvaliador = null;
            const caminhoRotaAvaliador = `${API_BASE_URL}/avaliador/${currentPersonId}`;
            const respObterAvaliador = await fetch(caminhoRotaAvaliador);
            if (respObterAvaliador.status === 200) {
                //existe, pode excluir
                responseAvaliador = await fetch(caminhoRotaAvaliador, {
                    method: 'DELETE'
                });
            }

            //se é avaliado, excluir da tabela avaliado primeiro
            let responseAvaliado = null;
            const caminhoRotaAvaliado = `${API_BASE_URL}/avaliado/${currentPersonId}`;
            const respObterAvaliado = await fetch(caminhoRotaAvaliado);
            if (respObterAvaliado.status === 200) {
                //existe, pode excluir
                responseAvaliado = await fetch(caminhoRotaAvaliado, {
                    method: 'DELETE'
                });
            }

            //verificar se é funcionário, se for, excluir da tabela funcionário primeiro
            const caminhoRota = `${API_BASE_URL}/funcionario/${currentPersonId}`;
            const respObterFuncionario = await fetch(caminhoRota);
            //    console.log('Resposta ao obter funcionário para exclusão: ' + respObterFuncionario.status);
            if (respObterFuncionario.status === 200) {
                //existe, pode excluir
                responseFuncionario = await fetch(caminhoRota, {
                    method: 'DELETE'
                });
            }

            responseFuncionario = await fetch(`${API_BASE_URL}/pessoa/${currentPersonId}`, {
                method: 'DELETE'
            });
            responsePessoa = responseFuncionario;
            //  console.log('Pessoa excluída' + responseFuncionario.status);
        }

        if (responsePessoa.ok && (operacao === 'incluir' || operacao === 'alterar')) {
            mostrarMensagem(`Pessoa ${operacao === 'incluir' ? 'incluída' : 'alterada'} com sucesso!`, 'success');
            limparFormulario();
            carregarPessoas();
        } else if (responsePessoa.ok && operacao === 'excluir') {
            mostrarMensagem('Pessoa excluída com sucesso!', 'success');
            limparFormulario();
            carregarPessoas();
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarMensagem('Erro ao incluir ou alterar a pessoa', 'error');
    }

    mostrarBotoes(true, false, false, false, false, false);// mostrarBotoes(btBuscar, btIncluir, btAlterar, btExcluir, btSalvar, btCancelar)
    bloquearCampos(false);//libera pk e bloqueia os demais campos
    document.getElementById('searchId').focus();
}
// Função para cancelar operação
function cancelarOperacao() {
    limparFormulario();
    mostrarBotoes(true, false, false, false, false, false);// mostrarBotoes(btBuscar, btIncluir, btAlterar, btExcluir, btSalvar, btCancelar)
    bloquearCampos(false);//libera pk e bloqueia os demais campos
    document.getElementById('searchId').focus();
    mostrarMensagem('Operação cancelada', 'info');
}

// Função para carregar lista de pessoas
async function carregarPessoas() {
    try {
        const response = await fetch(`${API_BASE_URL}/pessoa`);

        if (response.ok) {
            const pessoas = await response.json();
            renderizarTabelaPessoas(pessoas);
        } else {
            throw new Error('Erro ao carregar pessoas');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarMensagem('Erro ao carregar lista de pessoas', 'error');
    }
}

// Função para renderizar tabela de pessoas
function renderizarTabelaPessoas(pessoas) {
    pessoasTableBody.innerHTML = '';

    pessoas.forEach(pessoa => {
        const row = document.createElement('tr');
        row.innerHTML = `
                    <td>
                        <button class="btn-id" onclick="selecionarPessoa(${pessoa.id_pessoa})">
                            ${pessoa.id_pessoa}
                        </button>
                    </td>
                    <td>${pessoa.nome_pessoa}</td>
                    <td>${pessoa.email_pessoa}</td>
                    <td>${pessoa.telefone_pessoa || ''}</td>
                    <td>${pessoa.cpf_pessoa || ''}</td>
                    <td>${pessoa.endereco_pessoa || ''}</td>
                    <td>${pessoa.primeiro_acesso_pessoa ? 'Sim' : 'Não'}</td>
                    <td>${formatarData(pessoa.data_nascimento)}</td>                 
                `;
        pessoasTableBody.appendChild(row);
    });
}

// Função para selecionar pessoa da tabela
async function selecionarPessoa(id) {
    searchId.value = id;
    await buscarPessoa();
}

