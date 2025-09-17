const { Pool } = require('pg');

// Configuração da conexão com o banco PostgreSQL
const dbConfig = {
        host: 'localhost',
  port: process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432,
  user: process.env.PG_USER || 'postgres',
          password: 'Lageado001.',
  database: process.env.PG_DATABASE || 'milkmoo',
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false,
  // auth_method: 'scram-sha-256', // Esta opção não é diretamente suportada pelo node-postgres para forçar o método de autenticação

  idleTimeoutMillis: 10000,       // tempo máximo que uma conexão pode ficar ociosa
  connectionTimeoutMillis: 2000,  // timeout para obter conexão do pool
};

const schema = process.env.PG_SCHEMA || 'public';

// Pool de conexões
const pool = new Pool({
  ...dbConfig,
  max: 10,
  min: 0,
});

// Listener de erros inesperados
pool.on('error', (err) => {
  console.error('Erro inesperado no pool de conexões:', err);
  process.exit(-1);
});

// Testa a conexão com o banco
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('Conectado ao PostgreSQL com sucesso!');
    await client.query(`SET search_path TO ${schema}`);
    client.release();
    return true;
  } catch (err) {
    console.error('Erro ao conectar com o PostgreSQL:', err);
    return false;
  }
};

// Executa queries simples
const query = async (text, params) => {
  const client = await pool.connect();
  try {
    await client.query(`SET search_path TO ${schema}`);
    const result = await client.query(text, params);
    return result;
  } catch (error) {
    console.error('Erro ao executar query:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Executa transações
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SET search_path TO ${schema}`);

    const result = await callback(client);

    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erro na transação:', error);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  query,
  transaction,
  testConnection,
};
