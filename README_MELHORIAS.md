
# Melhorias implementadas (2025-09-09)

- **CRUD de Pagamento**: rotas `/pagamento` (GET/POST/GET:id/PUT:id/DELETE:id) e controller `pagamentoController.js`.
- **Tabela `pagamento`**: script `documentacao/pagamento_e_roles.sql` inclui criação da tabela e colunas de perfil em `usuario` (`tipo_usuario`, `is_master`).
- **Promoções de usuário**: `POST /usuario/:id/promover` (roles: cliente, funcionario, gerente) e `POST /usuario/:id/master` para definir *gerente master*.
- **Páginas Frontend**: 
  - `frontend/pagamento/pagamento.html` (cartão, dinheiro, pix)
  - `frontend/menu/index.html` (lista produtos, carrinho simples, finalizar venda)
  - `frontend/franquia/index.html` (placeholder CRUD)
  - `frontend/financeiro/index.html` (atalhos para vendas/pagamentos)
- **Integração do servidor**: `server.js` agora monta `/pagamento`.

> **Observações importantes**
> - As rotas de autorização/autenticação não foram reforçadas aqui (ex.: somente *gerente master* pode excluir usuários). Recomenda-se adicionar middleware de autenticação (JWT/cookies) e checagens de `is_master` antes de ações sensíveis.
> - O script SQL deve ser executado no seu PostgreSQL para criar/ajustar as tabelas.
> - A página de menu/carrinho é um esqueleto funcional que consome as rotas existentes e pode ser evoluída conforme o seu layout.

## Próximos passos sugeridos
1. Executar `documentacao/pagamento_e_roles.sql` no banco.
2. Ajustar controllers de `carrinho`/`venda` para calcular **total** e vincular itens à venda.
3. Implementar autenticação real e *guards* de rota baseados em `tipo_usuario` e `is_master`.
4. Preencher páginas de *Franquias* e *Financeiro* com tabelas e formulários consumindo suas respectivas rotas.
