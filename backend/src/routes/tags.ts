import { Router } from 'express';
import { z } from 'zod';
import { TagService } from '../services/TagService';
import { auth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createTagSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  color: z.string().max(30, 'Color too long').optional(),
});

const updateTagSchema = z.object({
  name: z.string().min(1).max(100, 'Name too long').optional(),
  color: z.string().max(30).optional(),
});

const addTagToNoteSchema = z.object({
  tagId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid tag ID'),
});

router.use(auth);

router.get('/', async (req: AuthRequest, res) => {
  const tags = await TagService.getTags(req.user!.id);
  res.json({ success: true, data: tags });
});

router.post('/', validate(createTagSchema), async (req: AuthRequest, res) => {
  const { name, color } = req.body;
  const tag = await TagService.createTag(req.user!.id, name, color);
  res.status(201).json({ success: true, data: tag });
});

router.put('/:id', validate(updateTagSchema), async (req: AuthRequest, res) => {
  const tag = await TagService.updateTag(req.params.id as string, req.user!.id, req.body);
  res.json({ success: true, data: tag });
});

router.delete('/:id', async (req: AuthRequest, res) => {
  const result = await TagService.deleteTag(req.params.id as string, req.user!.id);
  res.json({ success: true, data: result });
});

// Tag-Note association routes (mounted under /api/notes/:noteId/tags in index.ts)
export const noteTagRouter = Router({ mergeParams: true });

noteTagRouter.use(auth);

noteTagRouter.post('/', validate(addTagToNoteSchema), async (req: AuthRequest, res) => {
  const note = await TagService.addTagToNote(req.params.noteId as string, req.body.tagId, req.user!.id);
  res.json({ success: true, data: note });
});

noteTagRouter.delete('/:tagId', async (req: AuthRequest, res) => {
  const note = await TagService.removeTagFromNote(
    req.params.noteId as string,
    req.params.tagId as string,
    req.user!.id
  );
  res.json({ success: true, data: note });
});

export default router;
