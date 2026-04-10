import { Router } from 'express';
import { z } from 'zod';
import { NoteService } from '../services/NoteService';
import { auth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const createNoteSchema = z.object({
  title: z.string().max(500, 'Title too long').optional(),
  folderId: z.string().regex(OBJECT_ID_REGEX, 'Invalid folder ID').nullable().optional(),
});

const updateNoteSchema = z.object({
  title: z.string().max(500, 'Title too long').optional(),
  content: z.string().max(500000, 'Content too large (500KB limit)').optional(),
  folderId: z.string().regex(OBJECT_ID_REGEX, 'Invalid folder ID').nullable().optional(),
  tags: z.array(z.string().regex(OBJECT_ID_REGEX, 'Invalid tag ID')).max(50).optional(),
  isPinned: z.boolean().optional(),
  isFavorite: z.boolean().optional(),
});

const moveNoteSchema = z.object({
  folderId: z.string().regex(OBJECT_ID_REGEX, 'Invalid folder ID').nullable(),
});

const querySchema = z.object({
  folderId: z.string().regex(/^[0-9a-fA-F]{24}$|^null$/, 'Invalid folder ID').optional(),
  tag: z.string().regex(OBJECT_ID_REGEX, 'Invalid tag ID').optional(),
  search: z.string().max(200, 'Search query too long').optional(),
  pinned: z.enum(['true', 'false']).optional(),
  favorite: z.enum(['true', 'false']).optional(),
  trashed: z.enum(['true', 'false']).optional(),
  sort: z.enum(['updatedAt', 'createdAt', 'title', 'lastEditedAt']).optional(),
  page: z.string().regex(/^\d+$/, 'Page must be a number').optional(),
  limit: z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
});

router.use(auth);

router.get('/', async (req: AuthRequest, res) => {
  const q = req.query as any;
  const filters: any = {};

  if (q.folderId !== undefined) {
    filters.folderId = q.folderId === 'null' ? null : q.folderId;
  }
  if (q.tag) filters.tag = q.tag;
  if (q.search) filters.search = q.search;
  if (q.pinned) filters.isPinned = q.pinned === 'true';
  if (q.favorite) filters.isFavorite = q.favorite === 'true';
  if (q.trashed) filters.isTrashed = q.trashed === 'true';
  if (q.sort) filters.sortBy = q.sort;
  if (q.page) filters.page = Math.max(1, parseInt(q.page));
  if (q.limit) filters.limit = Math.min(Math.max(1, parseInt(q.limit)), 100);

  const result = await NoteService.getNotes(req.user!.id, filters);
  res.json({ success: true, data: result });
});

router.post('/', validate(createNoteSchema), async (req: AuthRequest, res) => {
  const { title, folderId } = req.body;
  const note = await NoteService.createNote(req.user!.id, folderId, title);
  res.status(201).json({ success: true, data: note });
});

router.get('/stats', async (req: AuthRequest, res) => {
  const stats = await NoteService.getStats(req.user!.id);
  res.json({ success: true, data: stats });
});

router.delete('/trash', async (req: AuthRequest, res) => {
  const result = await NoteService.emptyTrash(req.user!.id);
  res.json({ success: true, data: result });
});

router.get('/:id', async (req: AuthRequest, res) => {
  const note = await NoteService.getNote(req.params.id as string, req.user!.id);
  res.json({ success: true, data: note });
});

router.put('/:id', validate(updateNoteSchema), async (req: AuthRequest, res) => {
  const note = await NoteService.updateNote(req.params.id as string, req.user!.id, req.body);
  res.json({ success: true, data: note });
});

router.delete('/:id', async (req: AuthRequest, res) => {
  const note = await NoteService.deleteNote(req.params.id as string, req.user!.id);
  res.json({ success: true, data: note });
});

router.post('/:id/restore', async (req: AuthRequest, res) => {
  const note = await NoteService.restoreNote(req.params.id as string, req.user!.id);
  res.json({ success: true, data: note });
});

router.delete('/:id/permanent', async (req: AuthRequest, res) => {
  const result = await NoteService.permanentDelete(req.params.id as string, req.user!.id);
  res.json({ success: true, data: result });
});

router.post('/:id/duplicate', async (req: AuthRequest, res) => {
  const note = await NoteService.duplicateNote(req.params.id as string, req.user!.id);
  res.status(201).json({ success: true, data: note });
});

router.put('/:id/move', validate(moveNoteSchema), async (req: AuthRequest, res) => {
  const note = await NoteService.moveNote(req.params.id as string, req.user!.id, req.body.folderId);
  res.json({ success: true, data: note });
});

router.put('/:id/pin', async (req: AuthRequest, res) => {
  const note = await NoteService.togglePin(req.params.id as string, req.user!.id);
  res.json({ success: true, data: note });
});

router.put('/:id/favorite', async (req: AuthRequest, res) => {
  const note = await NoteService.toggleFavorite(req.params.id as string, req.user!.id);
  res.json({ success: true, data: note });
});

export default router;
