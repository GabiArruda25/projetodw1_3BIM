-- Tabela pagamento
CREATE TABLE IF NOT EXISTS pagamento (
  id_pagamento SERIAL PRIMARY KEY,
  id_venda INTEGER NOT NULL REFERENCES venda(id_venda) ON DELETE CASCADE,
  metodo VARCHAR(12) NOT NULL CHECK (metodo IN ('cartao','dinheiro','pix')),
  valor NUMERIC(12,2) NOT NULL CHECK (valor >= 0),
  status VARCHAR(16) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','aprovado','cancelado')),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Campos de perfil do usuário
ALTER TABLE usuario
  ADD COLUMN IF NOT EXISTS tipo_usuario VARCHAR(20) NOT NULL DEFAULT 'cliente',
  ADD COLUMN IF NOT EXISTS is_master BOOLEAN NOT NULL DEFAULT FALSE;