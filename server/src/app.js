require('dotenv').config();

const cors = require('cors');
const express = require('express');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const allowedOrigin = process.env.CORS_ORIGIN;

if (!allowedOrigin) {
  throw new Error('CORS_ORIGIN must be set to the allowed frontend origin.');
}

let parsedOrigin;
try {
  parsedOrigin = new URL(allowedOrigin);
} catch {
  throw new Error('CORS_ORIGIN must be a valid HTTP or HTTPS origin.');
}

if (
  !['http:', 'https:'].includes(parsedOrigin.protocol) ||
  parsedOrigin.origin !== allowedOrigin
) {
  throw new Error('CORS_ORIGIN must be a valid HTTP or HTTPS origin.');
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === allowedOrigin) {
        return callback(null, true);
      }

      const error = new Error('Origin is not allowed by CORS.');
      error.statusCode = 403;
      return callback(error);
    },
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiRoutes);

app.use((req, res, next) => {
  const error = new Error('Not Found');
  error.statusCode = 404;
  next(error);
});

app.use(errorHandler);

module.exports = app;
