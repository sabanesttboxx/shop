const http = require('http');
const { Pool } = require('pg');
const pool = new Pool();  // PGHOST, PGUSER, PGPASSWORD, PGDATABASE

http.createServer(async (req, res) => {
  try {
    if (req.url === '/healthz') return res.end('ok');
    if (req.url === '/readyz') { await pool.query('SELECT 1'); return res.end('ready'); }
    await pool.query('CREATE TABLE IF NOT EXISTS visits(id serial)');
    await pool.query('INSERT INTO visits DEFAULT VALUES');
    const r = await pool.query('SELECT count(*) FROM visits');
    res.end(JSON.stringify({ visits: r.rows[0].count, pod: process.env.HOSTNAME }));
  } catch (e) {
    console.error(e.message);
    res.statusCode = 503;
    res.end('db error');
  }
}).listen(8080);
