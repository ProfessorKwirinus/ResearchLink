const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        await db.one('SELECT 1 AS result');

        res.status(200).json({
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        res.status(503).json({
            error: {
                code: 'DATABASE_UNAVAILABLE',
                message: 'Database is unavailable'
            }
        });
    }
});

module.exports = router;