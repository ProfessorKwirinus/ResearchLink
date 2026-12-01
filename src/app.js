const express = require('express');
const healthRouter = require('./routes/health');

const app = express();

app.disable('x-powered-by');

app.use(express.json());

app.use('/health', healthRouter);

module.exports = app;