-- Script para adicionar coluna imagem_url na tabela produto
-- Execute este script se a tabela produto já existir no banco de dados

-- Adicionar coluna imagem_url se ela não existir
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'produto' 
        AND column_name = 'imagem_url'
    ) THEN
        ALTER TABLE produto ADD COLUMN imagem_url VARCHAR(255);
        RAISE NOTICE 'Coluna imagem_url adicionada à tabela produto';
    ELSE
        RAISE NOTICE 'Coluna imagem_url já existe na tabela produto';
    END IF;
END $$;

-- Atualizar produtos existentes com URLs de exemplo (opcional)
UPDATE produto SET imagem_url = '/uploads/images/produtos/leite-integral.jpg' WHERE nome_produto LIKE '%Leite Integral%';
UPDATE produto SET imagem_url = '/uploads/images/produtos/queijo-mussarela.jpg' WHERE nome_produto LIKE '%Queijo Mussarela%';
UPDATE produto SET imagem_url = '/uploads/images/produtos/iogurte-natural.jpg' WHERE nome_produto LIKE '%Iogurte Natural%';
UPDATE produto SET imagem_url = '/uploads/images/produtos/manteiga.jpg' WHERE nome_produto LIKE '%Manteiga%';
UPDATE produto SET imagem_url = '/uploads/images/produtos/requeijao.jpg' WHERE nome_produto LIKE '%Requeijão%';

