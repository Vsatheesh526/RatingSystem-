import express from 'express';
import { pool } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route GET /stores
 * @desc Get all stores with user ratings
 * @access Private
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [stores] = await pool.execute(`
      SELECT 
        s.id, 
        s.name, 
        s.email, 
        s.address, 
        s.overall_rating, 
        s.total_ratings,
        r.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id AND r.user_id = ?
      ORDER BY s.name
    `, [req.user.id]);

    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

/**
 * @route GET /stores/admin
 * @desc Get all stores (Admin only)
 * @access Private (Admin)
 */
router.get('/admin', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const [stores] = await pool.execute(`
      SELECT 
        s.id, 
        s.name, 
        s.email, 
        s.address, 
        s.overall_rating, 
        s.total_ratings,
        u.name as owner_name
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      ORDER BY s.name
    `);

    res.json(stores);
  } catch (error) {
    console.error('Get admin stores error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

/**
 * @route GET /stores/owner
 * @desc Get all stores owned by the current store owner
 * @access Private (Store Owner)
 */
router.get('/owner', authenticateToken, authorizeRoles('store_owner'), async (req, res) => {
  try {
    const [stores] = await pool.execute(`
      SELECT 
        s.id, 
        s.name, 
        s.email, 
        s.address, 
        s.overall_rating, 
        s.total_ratings,
        s.created_at
      FROM stores s
      WHERE s.owner_id = ?
      ORDER BY s.created_at DESC
    `, [req.user.id]);

    res.json(stores);
  } catch (error) {
    console.error('Get owner stores error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

/**
 * @route POST /stores
 * @desc Create new store (Admin only)
 * @access Private (Admin)
 */
router.post('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { name, email, address } = req.body;

    // Validation
    if (!name || !email || !address) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (name.length < 10 || name.length > 15) {
      return res.status(400).json({ error: 'Name must be between 10-15 characters' });
    }

    if (address.length > 400) {
      return res.status(400).json({ error: 'Address exceeds 400 character limit' });
    }

    // Check for existing store email
    const [existingStores] = await pool.execute(
      'SELECT id FROM stores WHERE email = ?',
      [email]
    );

    if (existingStores.length > 0) {
      return res.status(400).json({ error: 'Store email already exists' });
    }

    // Create new store
    const [result] = await pool.execute(
      'INSERT INTO stores (name, email, address) VALUES (?, ?, ?)',
      [name, email, address]
    );

    // Return created store
    const [newStore] = await pool.execute(
      `SELECT 
        id, 
        name, 
        email, 
        address, 
        overall_rating, 
        total_ratings, 
        created_at 
      FROM stores WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(newStore[0]);
  } catch (error) {
    console.error('Add store error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

/**
 * @route POST /stores/owner
 * @desc Create new store (Store Owner only)
 * @access Private (Store Owner)
 */
router.post('/owner', authenticateToken, authorizeRoles('store_owner'), async (req, res) => {
  try {
    const { name, email, address } = req.body;

    // Validation
    if (!name || !email || !address) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (name.length < 10 || name.length > 15) {
      return res.status(400).json({ error: 'Name must be between 10-15 characters' });
    }

    if (address.length > 400) {
      return res.status(400).json({ error: 'Address exceeds 400 character limit' });
    }

    // Check for existing store email
    const [existingStores] = await pool.execute(
      'SELECT id FROM stores WHERE email = ?',
      [email]
    );

    if (existingStores.length > 0) {
      return res.status(400).json({ error: 'Store email already exists' });
    }

    // Create new store with owner_id
    const [result] = await pool.execute(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, req.user.id]
    );

    // Return created store
    const [newStore] = await pool.execute(
      `SELECT 
        id, 
        name, 
        email, 
        address, 
        overall_rating, 
        total_ratings, 
        created_at 
      FROM stores WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(newStore[0]);
  } catch (error) {
    console.error('Add owner store error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

/**
 * @route GET /stores/:storeId/ratings
 * @desc Get ratings for a specific store (Store Owner only)
 * @access Private (Store Owner)
 */
router.get('/:storeId/ratings', authenticateToken, authorizeRoles('store_owner'), async (req, res) => {
  try {
    const { storeId } = req.params;

    // Verify store ownership
    const [stores] = await pool.execute(
      'SELECT id FROM stores WHERE id = ? AND owner_id = ?',
      [storeId, req.user.id]
    );

    if (stores.length === 0) {
      return res.status(403).json({ error: 'Access denied to this store' });
    }

    // Get ratings
    const [ratings] = await pool.execute(`
      SELECT 
        r.id, 
        r.rating, 
        r.comment, 
        r.created_at,
        u.name as user_name,
        u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.created_at DESC
    `, [storeId]);

    res.json(ratings);
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

export default router;