import { Router } from 'express';
import * as controller from '../controllers/notesController';

const router = Router();
router.post('/', controller.createNote);
router.get('/', controller.listNotes);
router.get('/:id', controller.getNote);
router.put('/:id', controller.updateNote);
router.delete('/:id', controller.deleteNote);
export default router;
