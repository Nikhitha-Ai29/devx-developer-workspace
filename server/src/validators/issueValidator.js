const mongoose = require('mongoose');

const allowedFields = new Set([
  'title',
  'description',
  'status',
  'priority',
  'category',
]);
const statuses = new Set(['Open', 'In Progress', 'Resolved']);
const priorities = new Set(['Low', 'Medium', 'High', 'Critical']);

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateIssueBody(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw validationError('Request body must be a JSON object.');
  }

  const keys = Object.keys(body);
  const unknownFields = keys.filter((key) => !allowedFields.has(key));
  if (unknownFields.length) {
    throw validationError(`Unknown field(s): ${unknownFields.join(', ')}.`);
  }

  const requiredFields = ['title', 'description'];
  if (!partial) {
    for (const field of requiredFields) {
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        throw validationError(`${field} is required and must be a non-empty string.`);
      }
    }
  } else if (keys.length === 0) {
    throw validationError('At least one issue field must be provided.');
  }

  for (const field of ['title', 'description', 'category']) {
    if (Object.hasOwn(body, field) && typeof body[field] !== 'string') {
      throw validationError(`${field} must be a string.`);
    }
    if (
      Object.hasOwn(body, field) &&
      requiredFields.includes(field) &&
      !body[field].trim()
    ) {
      throw validationError(`${field} must not be empty.`);
    }
  }

  if (Object.hasOwn(body, 'status') && !statuses.has(body.status)) {
    throw validationError(`status must be one of: ${Array.from(statuses).join(', ')}.`);
  }

  if (Object.hasOwn(body, 'priority') && !priorities.has(body.priority)) {
    throw validationError(
      `priority must be one of: ${Array.from(priorities).join(', ')}.`,
    );
  }

  return body;
}

function validateIssueId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw validationError('Issue id must be a valid MongoDB ObjectId.');
  }
}

function validateIssueQuery(query) {
  const allowedQueryFields = new Set(['search', 'status', 'priority']);
  const unknownFields = Object.keys(query).filter(
    (key) => !allowedQueryFields.has(key),
  );
  if (unknownFields.length) {
    throw validationError(`Unknown query parameter(s): ${unknownFields.join(', ')}.`);
  }

  if (Object.hasOwn(query, 'search') && typeof query.search !== 'string') {
    throw validationError('search must be a string.');
  }
  if (Object.hasOwn(query, 'status') && !statuses.has(query.status)) {
    throw validationError(`status must be one of: ${Array.from(statuses).join(', ')}.`);
  }
  if (Object.hasOwn(query, 'priority') && !priorities.has(query.priority)) {
    throw validationError(
      `priority must be one of: ${Array.from(priorities).join(', ')}.`,
    );
  }
}

module.exports = {
  validateIssueBody,
  validateIssueId,
  validateIssueQuery,
};
