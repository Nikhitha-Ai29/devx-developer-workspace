const Note = require('../models/Note');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listNotes({ search, category }) {
  const filter = {};
  if (category) {
    filter.category = category;
  }
  if (search && search.trim()) {
    const expression = new RegExp(escapeRegExp(search.trim()), 'i');
    filter.$or = [{ title: expression }, { content: expression }];
  }

  return Note.find(filter).sort({ createdAt: -1 });
}

async function getNote(id) {
  const note = await Note.findById(id);
  if (!note) {
    const error = new Error('Note not found.');
    error.statusCode = 404;
    throw error;
  }
  return note;
}

function createNote(data) {
  return Note.create(data);
}

async function updateNote(id, data) {
  const note = await Note.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!note) {
    const error = new Error('Note not found.');
    error.statusCode = 404;
    throw error;
  }
  return note;
}

async function setNotePinned(id, isPinned) {
  const note = await Note.findByIdAndUpdate(
    id,
    { isPinned },
    { new: true, runValidators: true },
  );
  if (!note) {
    const error = new Error('Note not found.');
    error.statusCode = 404;
    throw error;
  }
  return note;
}

async function deleteNote(id) {
  const note = await Note.findByIdAndDelete(id);
  if (!note) {
    const error = new Error('Note not found.');
    error.statusCode = 404;
    throw error;
  }
  return note;
}

module.exports = {
  createNote,
  deleteNote,
  getNote,
  listNotes,
  setNotePinned,
  updateNote,
};
