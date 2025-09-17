document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
      const response = await fetch("http://localhost:3001/login/verificarSenha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, senha: senha })
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Login realizado com sucesso!");
        window.location.href = "../menu/menu.html"; 
      } else {
        alert("⚠️ " + (data.message || "Erro no login"));
      }
    } catch (error) {
      console.error("Erro:", error);
      alert("❌ Não foi possível conectar ao servidor");
    }
  });
});
