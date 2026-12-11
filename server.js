import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.js';
import auth from './middleware/auth.js';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ message: 'Task Manager API is running' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must contain at least 6 characters.' });
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.execute('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [name.trim(), email.trim().toLowerCase(), hash]);
    const user = { id: result.insertId, name: name.trim(), email: email.trim().toLowerCase() };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (error) { console.error(error); res.status(500).json({ message: 'Could not create account. Check database configuration.' }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [(email || '').trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password || '', rows[0].password_hash))) return res.status(401).json({ message: 'Invalid email or password.' });
    const user = { id: rows[0].id, name: rows[0].name, email: rows[0].email };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (error) { console.error(error); res.status(500).json({ message: 'Login failed. Please try again.' }); }
});

app.get('/api/tasks', auth, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id,title,description,priority,status,DATE_FORMAT(due_date,"%Y-%m-%d") AS due_date,created_at,updated_at FROM tasks WHERE user_id=? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (error) { console.error(error); res.status(500).json({ message: 'Could not load tasks.' }); }
});

app.post('/api/tasks', auth, async (req, res) => {
  try {
    const { title, description='', priority='Medium', status='Pending', due_date=null } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Task title is required.' });
    const [result] = await pool.execute('INSERT INTO tasks (user_id,title,description,priority,status,due_date) VALUES (?,?,?,?,?,?)',
      [req.user.id,title.trim(),description,priority,status,due_date || null]);
    const [rows] = await pool.execute('SELECT id,title,description,priority,status,DATE_FORMAT(due_date,"%Y-%m-%d") AS due_date FROM tasks WHERE id=? AND user_id=?', [result.insertId,req.user.id]);
    res.status(201).json(rows[0]);
  } catch (error) { console.error(error); res.status(500).json({ message: 'Could not create task.' }); }
});

app.put('/api/tasks/:id', auth, async (req, res) => {
  try {
    const { title, description='', priority='Medium', status='Pending', due_date=null } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Task title is required.' });
    const [result] = await pool.execute('UPDATE tasks SET title=?,description=?,priority=?,status=?,due_date=? WHERE id=? AND user_id=?',
      [title.trim(),description,priority,status,due_date || null,req.params.id,req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    const [rows] = await pool.execute('SELECT id,title,description,priority,status,DATE_FORMAT(due_date,"%Y-%m-%d") AS due_date FROM tasks WHERE id=? AND user_id=?', [req.params.id,req.user.id]);
    res.json(rows[0]);
  } catch (error) { console.error(error); res.status(500).json({ message: 'Could not update task.' }); }
});

app.delete('/api/tasks/:id', auth, async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM tasks WHERE id=? AND user_id=?', [req.params.id,req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task deleted successfully.' });
  } catch (error) { console.error(error); res.status(500).json({ message: 'Could not delete task.' }); }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running at http://localhost:${port}`));
