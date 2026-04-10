import { Router } from 'express';
import { z } from 'zod';
import { FolderService } from '../services/FolderService';
import { auth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const createFolderSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200, 'Name too long'),
  parentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid parent ID').nullable().optional(),
  icon: z.string().max(50, 'Icon too long').optional(),
  color: z.string().max(30, 'Color too long').optional(),
});

const updateFolderSchema = z.object({
  name: z.string().min(1).max(200, 'Name too long').optional(),
  icon: z.string().max(50).optional(),
  color: z.string().max(30).optional(),
  parentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid parent ID').nullable().optional(),
  position: z.number().int().min(0).max(10000).optional(),
});

router.use(auth);

router.get('/', async (req: AuthRequest, res) => {
  const folders = await FolderService.getFolders(req.user!.id);
  res.json({ success: true, data: folders });
});

router.get('/tree', async (req: AuthRequest, res) => {
  const tree = await FolderService.getFolderTree(req.user!.id);
  res.json({ success: true, data: tree });
});

router.post('/', validate(createFolderSchema), async (req: AuthRequest, res) => {
  const { name, parentId, icon, color } = req.body;
  const folder = await FolderService.createFolder(req.user!.id, name, parentId, icon, color);
  res.status(201).json({ success: true, data: folder });
});

router.put('/:id', validate(updateFolderSchema), async (req: AuthRequest, res) => {
  const folder = await FolderService.updateFolder(req.params.id as string, req.user!.id, req.body);
  res.json({ success: true, data: folder });
});

router.delete('/:id', async (req: AuthRequest, res) => {
  const result = await FolderService.deleteFolder(req.params.id as string, req.user!.id);
  res.json({ success: true, data: result });
});

export default router;
