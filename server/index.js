require('dotenv').config();
console.log("POSTGRES_URL:", process.env.POSTGRES_URL);
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

app.use(bodyParser.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));

const pool = new Pool({ connectionString: String(process.env.POSTGRES_URL) });


async function ensureTables() {
  // Create a simple users and agents tables if they don't exist
  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    name TEXT,
    description TEXT,
    avatar_url TEXT,
    system_prompt TEXT,
    first_message TEXT,
    voice_model TEXT,
    voice_pitch NUMERIC,
    voice_speed NUMERIC,
    voice_tone NUMERIC,
    voice_accent TEXT,
    llm_model TEXT,
    llm_temperature NUMERIC,
    llm_max_tokens INTEGER,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
  )`);
}

ensureTables().catch((err) => {
  console.error('Failed to ensure tables', err);
});

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

async function getUserFromToken(req) {
  try {
    const token = req.cookies?.token;
    if (!token) return null;
    const decoded = jwt.verify(token, JWT_SECRET);
    const { rows } = await pool.query('SELECT id, email FROM users WHERE id = $1', [decoded.id]);
    return rows[0] || null;
  } catch (err) {
    return null;
  }
}

async function authMiddleware(req, res, next) {
  const user = await getUserFromToken(req);
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  req.user = user;
  next();
}

// Auth endpoints
app.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  try {
    const password_hash = await bcrypt.hash(password, 10);
    const id = crypto.randomUUID();
    await pool.query('INSERT INTO users(id, email, password_hash) VALUES($1, $2, $3)', [id, email, password_hash]);
    const user = { id, email };
    const token = signToken(user);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to sign up' });
  }
});

app.post('/api/auth/signin', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  try {
    const { rows } = await pool.query('SELECT id, email, password_hash FROM users WHERE email = $1', [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken(user);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    res.json({ user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to sign in' });
  }
});

app.post('/api/auth/signout', (req, res) => {
  res.clearCookie('token');
  res.status(204).end();
});

app.get('/api/auth/session', async (req, res) => {
  const user = await getUserFromToken(req);
  res.json({ user });
});

// Agents endpoints
app.get('/api/agents', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM agents ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch agents' });
  }
});

app.get('/api/agents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM agents WHERE id = $1', [id]);
    res.json(rows[0] || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch agent' });
  }
});

app.post('/api/agents', authMiddleware, async (req, res) => {
  try {
    const body = req.body;
    const id = crypto.randomUUID();
    const userId = req.user.id;
    const sql = `INSERT INTO agents(
      id, user_id, name, description, avatar_url, system_prompt, first_message,
      voice_model, voice_pitch, voice_speed, voice_tone, voice_accent,
      llm_model, llm_temperature, llm_max_tokens
    ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`;
    const values = [
      id,
      userId,
      body.name || null,
      body.description || null,
      body.avatar_url || null,
      body.system_prompt || null,
      body.first_message || null,
      body.voice_model || null,
      body.voice_pitch ?? null,
      body.voice_speed ?? null,
      body.voice_tone ?? null,
      body.voice_accent || null,
      body.llm_model || null,
      body.llm_temperature ?? null,
      body.llm_max_tokens ?? null,
    ];
    const { rows } = await pool.query(sql, values);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create agent' });
  }
});

app.patch('/api/agents/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const keys = Object.keys(req.body);
    if (keys.length === 0) return res.status(400).json({ message: 'No fields to update' });
    const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
    const values = keys.map((k) => req.body[k]);
    const sql = `UPDATE agents SET ${sets}, updated_at = now() WHERE id = $${keys.length + 1} RETURNING *`;
    const { rows } = await pool.query(sql, [...values, id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update agent' });
  }
});

app.delete('/api/agents/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM agents WHERE id = $1', [id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete agent' });
  }
});

app.listen(PORT, () => console.log(`API listening on ${PORT}`));
