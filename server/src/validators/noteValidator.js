const mongoose = require('mongoose');

const allowedFields = new Set([
  'title',
  'content',
  'category',
  'tags',
  'isPinned',
]);

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateNoteBody(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw validationError('Request body must be a JSON object.');
  }

  const keys = Object.keys(body);
  const unknownFields = keys.filter((key) => !allowedFields.has(key));
  if (unknownFields.length) {
    throw validationError(`Unknown field(s): ${unknownFields.join(', ')}.`);
  }
  if (partial && keys.length === 0) {
    throw validationError('At least one note field must be provided.');
  }

  for (const field of ['title', 'content']) {
    if (
      (!partial || Object.hasOwn(body, field)) &&
      (typeof body[field] !== 'string' || !body[field].trim())
    ) {
      throw validationError(`${field} is required and must be a non-empty string.`);
    }
  }

  if (Object.hasOwn(body, 'category') && typeof body.category !== 'string') {
    throw validationError('category must be a string.');
  }
  if (
    Object.hasOwn(body, 'tags') &&
    (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== 'string'))
  ) {
    throw validationError('tags must be an array of strings.');
  }
  if (Object.hasOwn(body, 'isPinned') && typeof body.isPinned !== 'boolean') {
    throw validationError('isPinned must be a boolean.');
  }

  return body;
}

function validateNoteId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw validationError('Note id must be a valid MongoDB ObjectId.');
  }
}

function validateNoteQuery(query) {
  const allowedQueryFields = new Set(['search', 'category']);
  const unknownFields = Object.keys(query).filter(
    (key) => !allowedQueryFields.has(key),
  );
  if (unknownFields.length) {
    throw validationError(`Unknown query parameter(s): ${unknownFields.join(', ')}.`);
  }

  for (const field of ['search', 'category']) {
    if (Object.hasOwn(query, field) && typeof query[field] !== 'string') {
      throw validationError(`${field} must be a string.`);
    }
  }
}

function validatePinBody(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    typeof body.isPinned !== 'boolean'
  ) {
    throw validationError('Request body must contain only a boolean isPinned field.');
  }
  return body.isPinned;
}

module.exports = {
  validateNoteBody,
  validateNoteId,
  validateNoteQuery,
  validatePinBody,
};
