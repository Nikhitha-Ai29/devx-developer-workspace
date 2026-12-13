const noteService = require('../services/noteService');
const {
  validateNoteBody,
  validateNoteId,
  validateNoteQuery,
  validatePinBody,
} = require('../validators/noteValidator');

async function listNotes(req, res) {
  validateNoteQuery(req.query);
  const notes = await noteService.listNotes(req.query);
  return res.status(200).json(notes);
}

async function getNote(req, res) {
  validateNoteId(req.params.id);
  const note = await noteService.getNote(req.params.id);
  return res.status(200).json(note);
}

async function createNote(req, res) {
  const data = validateNoteBody(req.body);
  const note = await noteService.createNote(data);
  return res.status(201).json(note);
}

async function updateNote(req, res) {
  validateNoteId(req.params.id);
  const data = validateNoteBody(req.body, { partial: true });
  const note = await noteService.updateNote(req.params.id, data);
  return res.status(200).json(note);
}

async function setNotePinned(req, res) {
  validateNoteId(req.params.id);
  const isPinned = validatePinBody(req.body);
  const note = await noteService.setNotePinned(req.params.id, isPinned);
  return res.status(200).json(note);
}

async function deleteNote(req, res) {
  validateNoteId(req.params.id);
  const note = await noteService.deleteNote(req.params.id);
  return res.status(200).json(note);
}

module.exports = {
  createNote,
  deleteNote,
  getNote,
  listNotes,
  setNotePinned,
  updateNote,
};
