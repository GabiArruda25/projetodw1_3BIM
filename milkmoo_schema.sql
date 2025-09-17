-- Script de criação das tabelas do sistema Milk Moo
SET search_path TO public;

-- Tabela pessoa
CREATE TABLE IF NOT EXISTS pessoa (
  id_pessoa SERIAL PRIMARY KEY,
  nome_pessoa VARCHAR(100) NOT NULL,
  email_pessoa VARCHAR(100) NOT NULL UNIQUE,
  telefone_pessoa VARCHAR(20),
  cpf_pessoa VARCHAR(14) UNIQUE,
  endereco_pessoa TEXT,
  data_nascimento DATE,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela usuario
CREATE TABLE IF NOT EXISTS usuario (
  id_usuario SERIAL PRIMARY KEY,
  nome_usuario VARCHAR(100) NOT NULL,
  email_usuario VARCHAR(100) NOT NULL UNIQUE,
  senha_usuario VARCHAR(255) NOT NULL,
  tipo_usuario VARCHAR(20) NOT NULL DEFAULT 'cliente',
  is_master BOOLEAN NOT NULL DEFAULT FALSE,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela franquia
CREATE TABLE IF NOT EXISTS franquia (
  id_franquia SERIAL PRIMARY KEY,
  nome_franquia VARCHAR(100) NOT NULL,
  endereco_franquia TEXT,
  telefone_franquia VARCHAR(20),
  email_franquia VARCHAR(100),
  responsavel_franquia VARCHAR(100),
  ativa BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela funcionario_franquia
CREATE TABLE IF NOT EXISTS funcionario_franquia (
  id_funcionario SERIAL PRIMARY KEY,
  nome_funcionario VARCHAR(100) NOT NULL,
  email_funcionario VARCHAR(100) NOT NULL UNIQUE,
  telefone_funcionario VARCHAR(20),
  cargo_funcionario VARCHAR(50),
  salario_funcionario DECIMAL(10,2),
  id_franquia INTEGER REFERENCES franquia(id_franquia) ON DELETE CASCADE,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela produto
CREATE TABLE IF NOT EXISTS produto (
  id_produto SERIAL PRIMARY KEY,
  nome_produto VARCHAR(100) NOT NULL,
  preco DECIMAL(10,2) NOT NULL CHECK (preco >= 0),
  categoria VARCHAR(50) NOT NULL,
  descricao TEXT,
  imagem_url VARCHAR(255),
  estoque INTEGER DEFAULT 0,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela carrinho
CREATE TABLE IF NOT EXISTS carrinho (
  id_carrinho SERIAL PRIMARY KEY,
  id_usuario INTEGER REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_produto INTEGER REFERENCES produto(id_produto) ON DELETE CASCADE,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unitario DECIMAL(10,2) NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela venda
CREATE TABLE IF NOT EXISTS venda (
  id_venda SERIAL PRIMARY KEY,
  id_usuario INTEGER REFERENCES usuario(id_usuario),
  id_franquia INTEGER REFERENCES franquia(id_franquia),
  valor_total DECIMAL(12,2) NOT NULL CHECK (valor_total >= 0),
  status VARCHAR(20) DEFAULT 'pendente',
  data_venda TIMESTAMP DEFAULT NOW(),
  observacoes TEXT
);

-- Tabela item_venda
CREATE TABLE IF NOT EXISTS item_venda (
  id_item_venda SERIAL PRIMARY KEY,
  id_venda INTEGER REFERENCES venda(id_venda) ON DELETE CASCADE,
  id_produto INTEGER REFERENCES produto(id_produto),
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL
);

-- Tabela pagamento
CREATE TABLE IF NOT EXISTS pagamento (
  id_pagamento SERIAL PRIMARY KEY,
  id_venda INTEGER NOT NULL REFERENCES venda(id_venda) ON DELETE CASCADE,
  metodo VARCHAR(12) NOT NULL CHECK (metodo IN ('cartao','dinheiro','pix')),
  valor NUMERIC(12,2) NOT NULL CHECK (valor >= 0),
  status VARCHAR(16) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','aprovado','cancelado')),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Inserindo dados de exemplo
INSERT INTO produto (nome_produto, preco, categoria, descricao) VALUES
('Leite Integral 1L', 4.50, 'Laticínios', 'Leite integral fresco'),
('Queijo Mussarela 500g', 12.90, 'Laticínios', 'Queijo mussarela fatiado'),
('Iogurte Natural 170g', 3.20, 'Laticínios', 'Iogurte natural cremoso'),
('Manteiga 200g', 8.50, 'Laticínios', 'Manteiga sem sal'),
('Requeijão 250g', 6.80, 'Laticínios', 'Requeijão cremoso')
ON CONFLICT DO NOTHING;

INSERT INTO franquia (nome_franquia, endereco_franquia, telefone_franquia, email_franquia, responsavel_franquia) VALUES
('Milk Moo Centro', 'Rua das Flores, 123 - Centro', '(11) 1234-5678', 'centro@milkmoo.com', 'João Silva'),
('Milk Moo Shopping', 'Av. Principal, 456 - Shopping Center', '(11) 2345-6789', 'shopping@milkmoo.com', 'Maria Santos'),
('Milk Moo Bairro', 'Rua do Comércio, 789 - Bairro Novo', '(11) 3456-7890', 'bairro@milkmoo.com', 'Pedro Costa')
ON CONFLICT DO NOTHING;

INSERT INTO usuario (nome_usuario, email_usuario, senha_usuario, tipo_usuario) VALUES
('Admin Sistema', 'admin@milkmoo.com', 'admin123', 'admin'),
('Cliente Teste', 'cliente@teste.com', 'cliente123', 'cliente')
ON CONFLICT DO NOTHING;
