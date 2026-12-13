const express = require('express');
const noteController = require('../controllers/noteController');

const router = express.Router();

router
  .route('/')
  .get(noteController.listNotes)
  .post(noteController.createNote);
router
  .route('/:id')
  .get(noteController.getNote)
  .patch(noteController.updateNote)
  .delete(noteController.deleteNote);
router.patch('/:id/pin', noteController.setNotePinned);

module.exports = router;
