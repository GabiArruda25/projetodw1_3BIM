document.addEventListener("DOMContentLoaded", async () => {
  const listaProdutos = document.getElementById("lista-produtos");

  try {
    const response = await fetch("/produto/listar");
    const produtos = await response.json();

    if (produtos.length === 0) {
      listaProdutos.innerHTML = "<p>Nenhum produto disponível no momento.</p>";
      return;
    }

    produtos.forEach((produto) => {
      const produtoCard = document.createElement("div");
      produtoCard.classList.add("produto-card");
      
      // Corrigir o problema do preço - usar valor_produto em vez de preco
      const preco = produto.valor_produto || produto.preco || 0;
      
      produtoCard.innerHTML = `
        <img src="${produto.imagem_url || 
          'https://via.placeholder.com/150'}" alt="${produto.nome_produto || produto.nome}">
        <h4>${produto.nome_produto || produto.nome}</h4>
        <p>R$ ${parseFloat(preco).toFixed(2)}</p>
        <button onclick="adicionarAoCarrinho({ id: ${produto.id_produto || produto.id}, nome: '${produto.nome_produto || produto.nome}', preco: ${preco} })">
          Adicionar ao Carrinho
        </button>
      `;
      listaProdutos.appendChild(produtoCard);
    });
  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
    listaProdutos.innerHTML = "<p>Erro ao carregar produtos. Tente novamente mais tarde.</p>";
  }
});

function abrirCardapio() {
  window.location.href = "./cardapio/cardapio.html";
}


