const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
app.use(express.json());

// Koneksi ke Master (Port 5432 internal Docker)
const masterPool = new Pool({
    host: 'db-master',
    database: 'mydb',
    user: 'myuser',
    password: 'mypassword',
    port: 5432,
});

// Koneksi ke Slave (Port 5432 internal Docker)
const slavePool = new Pool({
    host: 'db-slave',
    database: 'mydb',
    user: 'myuser',
    password: 'mypassword',
    port: 5432,
});

// Serve halaman utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API: Write Data (Harus ke Master)
app.post('/api/write', async (req, res) => {
    const { name } = req.body;
    try {
        const result = await masterPool.query('INSERT INTO users (name) VALUES ($1) RETURNING *', [name]);
        res.json({ success: true, node: 'Master (Write)', data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// API: Read Data dari Master
app.get('/api/read/master', async (req, res) => {
    try {
        const result = await masterPool.query('SELECT * FROM users ORDER BY id DESC');
        res.json({ node: 'Master', count: result.rowCount, data: result.rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Read Data dari Slave (Membuktikan data ter-replikasi)
app.get('/api/read/slave', async (req, res) => {
    try {
        const result = await slavePool.query('SELECT * FROM users ORDER BY id DESC');
        res.json({ node: 'Slave (Replica)', count: result.rowCount, data: result.rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => {
    console.log('Web Dashboard running on http://localhost:3000');
});