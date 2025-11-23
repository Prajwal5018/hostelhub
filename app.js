// app.js
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const pool = require('./config/db');
const { authMiddleware, adminOnly } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

// serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});
const upload = multer({ storage });

// JWT helper
function generateToken(user) {
  const payload = {
    id: user.id,
    role: user.role,
    department: user.department
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

/* ========== AUTH ========== */

/**
 * Secure registration:
 * - Default role is "student"
 * - To become admin, must send role="admin" + correct adminKey = ADMIN_SECRET
 *   otherwise request is rejected.
 */
app.post('/api/auth/register', async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'student',
    department = null,
    adminKey // NEW FIELD for admin security
  } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Determine final role & department
    let finalRole = 'student';
    let finalDept = null;

    if (role === 'admin') {
      // Only allow admin creation if secret key matches
      if (!adminKey || adminKey !== process.env.ADMIN_SECRET) {
        return res.status(403).json({ message: 'Invalid admin secret key' });
      }
      finalRole = 'admin';
      finalDept = department || null;
    }

    const id = uuidv4();
    const password_hash = await bcrypt.hash(password, 10);

    await pool.query(
      'INSERT INTO users (id, name, email, password_hash, role, department) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, email, password_hash, finalRole, finalDept]
    );

    res.status(201).json({ message: `User registered successfully as ${finalRole}` });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    delete user.password_hash;

    res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ========== STUDENT COMPLAINTS ========== */

app.post('/api/complaints', authMiddleware, upload.single('image'), async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Only students can create complaints' });
  }

  const { title, description, category, priority = 'MEDIUM' } = req.body;
  const image_path = req.file ? `/uploads/${req.file.filename}` : null;
  const student_id = req.user.id;

  if (!title || !description || !category) {
    return res.status(400).json({ message: 'Title, description and category are required' });
  }

  try {
    const id = uuidv4();
    let assigned_admin_id = null;

    // auto-assign admin based on department/category
    const [admins] = await pool.query(
      'SELECT id FROM users WHERE role = "admin" AND department = ?',
      [category]
    );
    if (admins.length > 0) {
      assigned_admin_id = admins[0].id;
    }

    await pool.query(
      `INSERT INTO complaints 
        (id, student_id, assigned_admin_id, title, description, category, priority, image_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, student_id, assigned_admin_id, title, description, category, priority, image_path]
    );

    res.status(201).json({ message: 'Complaint created successfully', complaintId: id });
  } catch (err) {
    console.error('Create complaint error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/complaints/my', authMiddleware, async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Only students can view their complaints' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM complaints WHERE student_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('My complaints error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ========== ADMIN COMPLAINTS ========== */

app.get('/api/admin/complaints', authMiddleware, adminOnly, async (req, res) => {
  const { status, category, priority, my } = req.query;

  let sql = 'SELECT c.*, u.name AS student_name FROM complaints c JOIN users u ON c.student_id = u.id WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND c.status = ?';
    params.push(status);
  }
  if (category) {
    sql += ' AND c.category = ?';
    params.push(category);
  }
  if (priority) {
    sql += ' AND c.priority = ?';
    params.push(priority);
  }
  if (my === 'true') {
    sql += ' AND c.assigned_admin_id = ?';
    params.push(req.user.id);
  }

  sql += ' ORDER BY FIELD(c.priority, "HIGH", "MEDIUM", "LOW"), c.created_at ASC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Admin complaints list error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/admin/complaints/:id/status', authMiddleware, adminOnly, async (req, res) => {
  const complaintId = req.params.id;
  const { status } = req.body;

  if (!['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM complaints WHERE id = ?', [complaintId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    const complaint = rows[0];

    let sql = 'UPDATE complaints SET status = ?, updated_at = NOW()';
    const params = [status];

    if (status === 'RESOLVED') {
      sql += ', resolved_at = NOW()';
    }

    sql += ' WHERE id = ?';
    params.push(complaintId);

    await pool.query(sql, params);

    const notifId = uuidv4();
    const message = `Your complaint "${complaint.title}" status changed to ${status}`;
    await pool.query(
      'INSERT INTO notifications (id, user_id, message) VALUES (?, ?, ?)',
      [notifId, complaint.student_id, message]
    );

    res.json({ message: 'Status updated and notification sent' });
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/admin/complaints/:id/assign', authMiddleware, adminOnly, async (req, res) => {
  const complaintId = req.params.id;
  const { adminId } = req.body;

  try {
    await pool.query(
      'UPDATE complaints SET assigned_admin_id = ? WHERE id = ?',
      [adminId, complaintId]
    );
    res.json({ message: 'Complaint assigned successfully' });
  } catch (err) {
    console.error('Assign admin error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ========== COMMENTS / CHAT ========== */

app.post('/api/complaints/:id/comments', authMiddleware, async (req, res) => {
  const complaintId = req.params.id;
  const { message } = req.body;
  const userId = req.user.id;

  if (!message) return res.status(400).json({ message: 'Message is required' });

  try {
    const [rows] = await pool.query('SELECT * FROM complaints WHERE id = ?', [complaintId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const id = uuidv4();
    await pool.query(
      'INSERT INTO comments (id, complaint_id, user_id, message) VALUES (?, ?, ?, ?)',
      [id, complaintId, userId, message]
    );

    res.status(201).json({ message: 'Comment added' });
  } catch (err) {
    console.error('Add comment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/complaints/:id/comments', authMiddleware, async (req, res) => {
  const complaintId = req.params.id;

  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.name AS user_name, u.role AS user_role
       FROM comments c 
       JOIN users u ON c.user_id = u.id
       WHERE c.complaint_id = ?
       ORDER BY c.created_at ASC`,
      [complaintId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Get comments error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ========== NOTIFICATIONS ========== */

app.get('/api/notifications', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/notifications/:id/read', authMiddleware, async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    console.error('Mark notif read error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ========== ANALYTICS ========== */

app.get('/api/admin/stats', authMiddleware, adminOnly, async (req, res) => {
  try {
    const [issuesByCategory] = await pool.query(
      'SELECT category, COUNT(*) AS count FROM complaints GROUP BY category'
    );

    const [avgResolutionRows] = await pool.query(
      `SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) AS avgHours
       FROM complaints
       WHERE status = "RESOLVED" AND resolved_at IS NOT NULL`
    );
    const avgResolutionHours = avgResolutionRows[0].avgHours || 0;

    const [statusCounts] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM complaints GROUP BY status`
    );

    res.json({
      issuesByCategory,
      avgResolutionHours,
      statusCounts
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ========== HEALTH CHECK ========== */

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

/* ========== SERVER START ========== */

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  try {
    await pool.query('SELECT 1');
    console.log(`Server running on port ${PORT}`);
    console.log('Connected to MySQL');
  } catch (err) {
    console.error('DB connection failed:', err);
  }
});
