const API_BASE_URL = '';

async function cadastrarUsuario() {
  const nome = document.getElementById("nomeCadastro").value;
  const email = document.getElementById("emailCadastro").value;
  const senha = document.getElementById("senhaCadastro").value;

  if (!nome || !email || !senha) {
    alert("Por favor, preencha todos os campos.");
    return;
  }

  try {
    const response = await fetch('/login/cadastrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha })
    });

    const data = await response.json();

    if (response.ok) {
      alert("Cadastro realizado com sucesso! Faça login para continuar.");
      window.location.href = "/login/abrirLogin";
    } else {
      alert(data.error || "Erro ao cadastrar. Tente novamente.");
    }
  } catch (error) {
    console.error("Erro ao cadastrar:", error);
    alert("Erro de conexão. Tente novamente mais tarde.");
  }
}