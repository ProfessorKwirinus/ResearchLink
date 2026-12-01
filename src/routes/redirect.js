
const express = require('express');
const db = require('../db');

const {
    isValidCode,
    sendError,
    databaseError
} = require('../utils');

const router = express.Router();

router.get('/:code', async (req, res) => {
    const { code } = req.params;

    if (!isValidCode(code)) {
        return sendError(
            res, 400,
            'INVALID_INPUT',
            'Invalid request data'
        );
    }

    try {
        const row = await db.oneOrNone(
            `UPDATE links
             SET clicks = clicks + 1
             WHERE code = $1
             RETURNING original_url`,
            [code]
        );

        if (!row) {
            return sendError(
                res, 404,
                'LINK_NOT_FOUND',
                'Short link not found'
            );
        }

        return res
            .set('Cache-Control', 'no-store')
            .location(row.original_url)
            .status(302)
            .end();

    } catch (error) {
        return databaseError(res, error);
    }
});

module.exports = router;
