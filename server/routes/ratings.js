import express from 'express';
import { pool } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Submit or update rating
router.post('/', authenticateToken, authorizeRoles('user'), async (req, res) => {
  try {
    const { storeId, rating, comment } = req.body;

    // Validation
    if (!storeId || !rating) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: 'Store ID and rating are required' 
      });
    }

    const numericRating = Number(rating);
    if (isNaN(numericRating)) {
      return res.status(400).json({
      error: 'Validation failed',
      details: 'Rating must be a valid number'
      });
    }

    // Verify store exists
    const [stores] = await pool.execute(
      'SELECT id FROM stores WHERE id = ?',
      [storeId]
    );

    if (stores.length === 0) {
      return res.status(404).json({ 
        error: 'Not found',
        details: 'Store not found' 
      });
    }

    // Check for existing rating
    const [existingRatings] = await pool.execute(
      'SELECT id, rating FROM ratings WHERE user_id = ? AND store_id = ?',
      [req.user.id, storeId]
    );

    const isUpdate = existingRatings.length > 0;
    const oldRating = isUpdate ? existingRatings[0].rating : 0;

    // Insert or update rating
    if (isUpdate) {
      await pool.execute(
        'UPDATE ratings SET rating = ?, comment = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
        [numericRating, comment || null, req.user.id, storeId]
      );
    } else {
      await pool.execute(
        'INSERT INTO ratings (user_id, store_id, rating, comment) VALUES (?, ?, ?, ?)',
        [req.user.id, storeId, numericRating, comment || null]
      );
    }

    // Recalculate store statistics
    const [stats] = await pool.execute(
      `SELECT 
        AVG(rating) as avg_rating, 
        COUNT(*) as total_ratings 
       FROM ratings 
       WHERE store_id = ?`,
      [storeId]
    );

    await pool.execute(
      'UPDATE stores SET overall_rating = ?, total_ratings = ? WHERE id = ?',
      [
        Math.round(stats[0].avg_rating * 10) / 10, 
        stats[0].total_ratings, 
        storeId
      ]
    );

    res.json({ 
      success: true,
      message: isUpdate ? 'Rating updated successfully' : 'Rating submitted successfully',
      data: { 
        storeId,
        rating: numericRating,
        isUpdate 
      }
    });

  } catch (error) {
    console.error('Rating submission error:', error);
    res.status(500).json({ 
      error: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Failed to process rating'
    });
  }
});

// Get user's ratings
router.get('/my-ratings', authenticateToken, async (req, res) => {
  try {
    const [ratings] = await pool.execute(
      `SELECT 
        r.id, 
        r.rating, 
        r.comment, 
        r.created_at,
        r.updated_at,
        s.name as store_name, 
        s.id as store_id
       FROM ratings r
       JOIN stores s ON r.store_id = s.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    res.json({ 
      success: true,
      count: ratings.length,
      data: ratings 
    });
  } catch (error) {
    console.error('Get ratings error:', error);
    res.status(500).json({ 
      error: 'Server error',
      details: 'Failed to retrieve ratings' 
    });
  }
});

export default router;