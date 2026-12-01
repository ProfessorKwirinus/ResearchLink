
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const healthRouter = require('./routes/health');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');

const { sendError } = require('./utils');

const app = express();

app.disable('x-powered-by');
app.disable('etag');

const openapiPath = path.join(
    __dirname,
    '..',
    'openapi.yaml'
);

const openapiDocument = YAML.parse(
    fs.readFileSync(openapiPath, 'utf8')
);

app.use('/health', healthRouter);
app.use('/api/links', linksRouter);
app.use('/r', redirectRouter);

app.get('/openapi.yaml', (req, res) => {
    res.type('application/yaml');
    res.sendFile(openapiPath);
});

app.use(
    '/docs',
    swaggerUi.serve,
    swaggerUi.setup(openapiDocument, {
        customSiteTitle: 'ResearchLink API Documentation'
    })
);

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
