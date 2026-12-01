
const crypto = require('node:crypto');

function generateCode() {
    return crypto.randomBytes(6).toString('base64url');
}

function isValidCode(code) {
    return (
        typeof code === 'string' &&
        code.length >= 3 &&
        code.length <= 32 &&
        !/[^A-Za-z0-9_-]/.test(code)
    );
}

function normalizeUrl(value) {
    if (
        typeof value !== 'string' ||
        value.length > 2048 ||
        !/^https?:\/\//.test(value) ||
        /[\s\\\x00-\x1F\x7F]/.test(value)
    ) {
        return null;
    }

    const authority = value.split('/')[2];

    if (!authority || authority.includes('@')) {
        return null;
    }

    try {
        const url = new URL(value);

        if (
            !url.hostname ||
            url.username ||
            url.password ||
            url.href.length > 2048
        ) {
            return null;
        }

        return url.href;
    } catch {
        return null;
    }
}

function isValidBody(body, allowedFields) {
    return (
        body !== null &&
        typeof body === 'object' &&
        !Array.isArray(body) &&
        Object.keys(body).every(
            key => allowedFields.includes(key)
        ) &&
        Object.hasOwn(body, 'originalUrl')
    );
}

function formatLink(row, req) {
    return {
        code: row.code,
        originalUrl: row.original_url,
        shortUrl:
            `${req.protocol}://${req.get('host')}/r/${row.code}`,
        createdAt: row.created_at.toISOString(),
        clicks: row.clicks
    };
}

function sendError(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message
        }
    });
}

function databaseError(res, error) {
    console.error('Database operation failed:', error.code || error.name);

    return sendError(
        res,
        503,
        'DATABASE_UNAVAILABLE',
        'Database is unavailable'
    );
}

module.exports = {
    generateCode,
    isValidCode,
    normalizeUrl,
    isValidBody,
    formatLink,
    sendError,
    databaseError
};
