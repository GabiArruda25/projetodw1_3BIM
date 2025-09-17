document.getElementById('contatoForm').addEventListener('submit', function(e) {
  e.preventDefault();
  
  // Simular envio da mensagem
  const formData = new FormData(this);
  const dados = Object.fromEntries(formData);
  
  // Validação básica
  if (!dados.nome || !dados.email || !dados.assunto || !dados.mensagem) {
    alert('Por favor, preencha todos os campos obrigatórios.');
    return;
  }
  
  // Simular processamento
  const btnEnviar = document.querySelector('.btn-enviar');
  const textoOriginal = btnEnviar.textContent;
  
  btnEnviar.textContent = 'Enviando...';
  btnEnviar.disabled = true;
  
  setTimeout(() => {
    // Mostrar mensagem de sucesso
    const mensagemSucesso = document.createElement('div');
    mensagemSucesso.className = 'mensagem-sucesso';
    mensagemSucesso.innerHTML = `
      <strong>Mensagem enviada com sucesso!</strong><br>
      Obrigado pelo contato, ${dados.nome}. Retornaremos em breve!
    `;
    
    // Inserir mensagem após o formulário
    this.parentNode.insertBefore(mensagemSucesso, this.nextSibling);
    
    // Limpar formulário
    this.reset();
    
    // Restaurar botão
    btnEnviar.textContent = textoOriginal;
    btnEnviar.disabled = false;
    
    // Remover mensagem após 5 segundos
    setTimeout(() => {
      if (mensagemSucesso.parentNode) {
        mensagemSucesso.parentNode.removeChild(mensagemSucesso);
      }
    }, 5000);
    
  }, 2000);
});

