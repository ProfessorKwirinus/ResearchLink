
const express = require('express');

const healthRouter = require('./routes/health');
const linksRouter = require('./routes/links');
const { sendError } = require('./utils');

const app = express();

app.disable('x-powered-by');
app.disable('etag');

app.use('/health', healthRouter);
app.use('/api/links', linksRouter);

app.use((error, req, res, next) => {
    if (error instanceof URIError) {
        return sendError(
            res, 400,
            'INVALID_INPUT',
            'Invalid request data'
        );
    }

    next(error);
});

module.exports = app;
