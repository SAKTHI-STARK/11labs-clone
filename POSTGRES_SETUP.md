This project previously used Supabase from the frontend. I changed the client-side data functions in `src/lib/api.ts` to call backend REST endpoints that should persist data into a Postgres database.

What I changed

- `src/lib/api.ts` now calls the following endpoints (via fetch):
  - POST  /api/agents        -> create an agent
  - PATCH /api/agents/:id    -> update an agent
  - DELETE /api/agents/:id   -> delete an agent
  - GET   /api/agents        -> list agents
  - GET   /api/agents/:id    -> get single agent

Notes & assumptions

- Authentication: the frontend no longer directly uses Supabase for CRUD. The backend is expected to handle authentication (cookies, tokens) and associate created/updated records with the authenticated user. Keep whatever auth you prefer (JWT, session cookie, or keep Supabase Auth server-side).

- Types: the TypeScript `Agent` type is still exported from `src/lib/supabase.ts` so UI typings remain compatible.

Backend implementation (example)

Below is a minimal Express + node-postgres example that implements the endpoints and stores data into Postgres. Add it in a separate server folder and run it alongside the Vite dev server.

Important: never connect directly to Postgres from browser code.

Example (Node/Express)

```js
// server/index.js
const express = require('express');
const bodyParser = require('body-parser');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.POSTGRES_URL });
const app = express();
app.use(bodyParser.json());

// List agents
app.get('/api/agents', async (req, res) => {
  const result = await pool.query('SELECT * FROM agents ORDER BY created_at DESC');
  res.json(result.rows);
});

// Get a single agent
app.get('/api/agents/:id', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('SELECT * FROM agents WHERE id = $1', [id]);
  res.json(result.rows[0] || null);
});

// Create agent (backend must attach user_id from session/auth)
app.post('/api/agents', async (req, res) => {
  const body = req.body;
  // Example: const userId = req.user.id;
  const userId = 'demo-user';
  const cols = ['name','description','avatar_url','system_prompt','first_message','voice_model','voice_pitch','voice_speed','voice_tone','voice_accent','llm_model','llm_temperature','llm_max_tokens'];
  const values = cols.map((c) => body[c]);
  const placeholders = values.map((_, i) => `$${i+1}`).join(', ');
  const insertSql = `INSERT INTO agents(user_id, ${cols.join(',')}) VALUES($1, ${placeholders}) RETURNING *`;
  const result = await pool.query(insertSql, [userId, ...values]);
  res.json(result.rows[0]);
});

// Update agent
app.patch('/api/agents/:id', async (req, res) => {
  const { id } = req.params;
  const keys = Object.keys(req.body);
  const sets = keys.map((k, i) => `${k} = $${i+1}`).join(', ');
  const values = keys.map((k) => req.body[k]);
  const sql = `UPDATE agents SET ${sets}, updated_at = now() WHERE id = $${keys.length+1} RETURNING *`;
  const result = await pool.query(sql, [...values, id]);
  res.json(result.rows[0]);
});

// Delete
app.delete('/api/agents/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM agents WHERE id = $1', [id]);
  res.status(204).end();
});

app.listen(3001, () => console.log('API listening on 3001'));
```

How to wire locally

- Start the API server on port 3001 (or any port). In development, you can proxy requests from Vite to the API (see `vite.config.ts` proxy option) so `/api/*` goes to `http://localhost:3001/api/*`.

- Set `POSTGRES_URL` (or your preferred env var) for the server.

Next steps I can help with

- Implement the example Node server in this repo (add a `server/` folder and scripts).
- Convert `AuthContext` to use a custom backend auth instead of Supabase Auth.
- Add proxy configuration in `vite.config.ts` for `/api`.

Tell me which next step you'd like me to take and I'll implement it.
