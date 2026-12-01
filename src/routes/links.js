
const express = require('express');
const db = require('../db');

const {
    generateCode,
    isValidCode,
    normalizeUrl,
    isValidBody,
    formatLink,
    sendError,
    databaseError
} = require('../utils');

const router = express.Router();
const jsonParser = express.json();

function badRequest(res) {
    return sendError(
        res, 400,
        'INVALID_INPUT',
        'Invalid request data'
    );
}

function notFound(res) {
    return sendError(
        res, 404,
        'LINK_NOT_FOUND',
        'Short link not found'
    );
}

function readJson(req, res, next) {
    jsonParser(req, res, error => {
        if (error) {
            return badRequest(res);
        }

        next();
    });
}

// POST /api/links
router.post('/', readJson, async (req, res) => {
    if (!isValidBody(req.body, ['originalUrl', 'alias'])) {
        return badRequest(res);
    }

    const originalUrl = normalizeUrl(req.body.originalUrl);
    const hasAlias = Object.hasOwn(req.body, 'alias');
    const alias = req.body.alias;

    if (!originalUrl || (hasAlias && !isValidCode(alias))) {
        return badRequest(res);
    }

    try {
        while (true) {
            const code = hasAlias ? alias : generateCode();

            const row = await db.oneOrNone(
                `INSERT INTO links (code, original_url)
                 VALUES ($1, $2)
                 ON CONFLICT (code) DO NOTHING
                 RETURNING *`,
                [code, originalUrl]
            );

            if (row) {
                return res
                    .status(201)
                    .location(`/api/links/${code}`)
                    .json(formatLink(row, req));
            }

            if (hasAlias) {
                return sendError(
                    res, 409,
                    'ALIAS_EXISTS',
                    'Alias already exists'
                );
            }
        }
    } catch (error) {
        return databaseError(res, error);
    }
});

// GET /api/links
router.get('/', async (req, res) => {
    try {
        const rows = await db.any(
            `SELECT * FROM links
             ORDER BY created_at DESC, code ASC`
        );

        return res.status(200).json(
            rows.map(row => formatLink(row, req))
        );
    } catch (error) {
        return databaseError(res, error);
    }
});

// GET /api/links/:code
router.get('/:code', async (req, res) => {
    const { code } = req.params;

    if (!isValidCode(code)) {
        return badRequest(res);
    }

    try {
        const row = await db.oneOrNone(
            'SELECT * FROM links WHERE code = $1',
            [code]
        );

        if (!row) {
            return notFound(res);
        }

        return res.status(200).json(formatLink(row, req));
    } catch (error) {
        return databaseError(res, error);
    }
});

// PATCH /api/links/:code
router.patch('/:code', readJson, async (req, res) => {
    const { code } = req.params;

    if (
        !isValidCode(code) ||
        !isValidBody(req.body, ['originalUrl'])
    ) {
        return badRequest(res);
    }

    const originalUrl = normalizeUrl(req.body.originalUrl);

    if (!originalUrl) {
        return badRequest(res);
    }

    try {
        const row = await db.oneOrNone(
            `UPDATE links
             SET original_url = $1
             WHERE code = $2
             RETURNING *`,
            [originalUrl, code]
        );

        if (!row) {
            return notFound(res);
        }

        return res.status(200).json(formatLink(row, req));
    } catch (error) {
        return databaseError(res, error);
    }
});

// DELETE /api/links/:code
router.delete('/:code', async (req, res) => {
    const { code } = req.params;

    if (!isValidCode(code)) {
        return badRequest(res);
    }

    try {
        const result = await db.result(
            'DELETE FROM links WHERE code = $1',
            [code]
        );

        if (result.rowCount === 0) {
            return notFound(res);
        }

        return res.status(204).end();
    } catch (error) {
        return databaseError(res, error);
    }
});

module.exports = router;
