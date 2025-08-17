import express from 'express';
import { pool } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get admin dashboard stats
router.get('/admin/stats', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    // Get total users (excluding current admin)
    const [userCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM users WHERE role != ? OR id = ?',
      ['admin', req.user.id]
    );

    // Get total stores
    const [storeCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM stores'
    );

    // Get total ratings
    const [ratingCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM ratings'
    );

    res.json({
      totalUsers: userCount[0].count,
      totalStores: storeCount[0].count,
      totalRatings: ratingCount[0].count
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get store owner dashboard stats
router.get('/store-owner/stats', authenticateToken, authorizeRoles('store_owner'), async (req, res) => {
  try {
    // Get store owned by this user
    const [stores] = await pool.execute(
      'SELECT id, name, overall_rating, total_ratings FROM stores WHERE owner_id = ?',
      [req.user.id]
    );

    if (stores.length === 0) {
      return res.status(404).json({ error: 'No store found for this owner' });
    }

    const store = stores[0];

    res.json({
      storeName: store.name,
      averageRating: store.overall_rating,
      totalRatings: store.total_ratings,
      storeId: store.id
    });
  } catch (error) {
    console.error('Get store owner stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;