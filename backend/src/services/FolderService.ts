import { Folder } from '../models/Folder';
import { Note } from '../models/Note';

export class FolderService {
  static async getFolders(userId: string) {
    return Folder.find({ userId }).sort({ position: 1, createdAt: 1 });
  }

  static async createFolder(
    userId: string,
    name: string,
    parentId?: string | null,
    icon?: string,
    color?: string
  ) {
    return Folder.create({
      userId,
      name,
      parentId: parentId || null,
      ...(icon && { icon }),
      ...(color && { color }),
    });
  }

  static async updateFolder(
    folderId: string,
    userId: string,
    data: { name?: string; icon?: string; color?: string; parentId?: string | null; position?: number }
  ) {
    // Validate parent folder ownership if parentId is being changed
    if (data.parentId) {
      const parentFolder = await Folder.findOne({ _id: data.parentId, userId });
      if (!parentFolder) {
        const err: any = new Error('Parent folder not found');
        err.statusCode = 404;
        throw err;
      }
      // Prevent circular reference
      if (data.parentId === folderId) {
        const err: any = new Error('A folder cannot be its own parent');
        err.statusCode = 400;
        throw err;
      }
    }

    const folder = await Folder.findOneAndUpdate(
      { _id: folderId, userId },
      data,
      { new: true, runValidators: true }
    );
    if (!folder) {
      const err: any = new Error('Folder not found');
      err.statusCode = 404;
      throw err;
    }
    return folder;
  }

  static async deleteFolder(folderId: string, userId: string) {
    const folder = await Folder.findOne({ _id: folderId, userId });
    if (!folder) {
      const err: any = new Error('Folder not found');
      err.statusCode = 404;
      throw err;
    }

    // Move notes in this folder to unfiled
    await Note.updateMany({ folderId, userId }, { folderId: null });

    // Recursively delete subfolders
    await this.deleteSubfolders(folderId, userId);

    await Folder.deleteOne({ _id: folderId });
    return { message: 'Folder deleted successfully' };
  }

  private static async deleteSubfolders(parentId: string, userId: string, depth: number = 0) {
    const MAX_DEPTH = 50;
    if (depth > MAX_DEPTH) {
      throw new Error('Folder nesting exceeds maximum allowed depth');
    }

    const children = await Folder.find({ parentId, userId });
    for (const child of children) {
      await Note.updateMany({ folderId: child._id, userId }, { folderId: null });
      await this.deleteSubfolders(child._id.toString(), userId, depth + 1);
      await Folder.deleteOne({ _id: child._id });
    }
  }

  static async getFolderTree(userId: string) {
    const folders = await Folder.find({ userId }).sort({ position: 1, createdAt: 1 }).lean();

    // Get note counts per folder
    const noteCounts = await Note.aggregate([
      { $match: { userId: folders.length > 0 ? folders[0].userId : null, isTrashed: false } },
      { $group: { _id: '$folderId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map<string, number>();
    for (const nc of noteCounts) {
      if (nc._id) {
        countMap.set(nc._id.toString(), nc.count);
      }
    }

    type FolderNode = typeof folders[number] & { children: FolderNode[]; noteCount: number };

    const folderMap = new Map<string, FolderNode>();
    const roots: FolderNode[] = [];

    for (const folder of folders) {
      const node: FolderNode = {
        ...folder,
        children: [],
        noteCount: countMap.get(folder._id.toString()) || 0,
      };
      folderMap.set(folder._id.toString(), node);
    }

    for (const node of folderMap.values()) {
      if (node.parentId) {
        const parent = folderMap.get(node.parentId.toString());
        if (parent) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      } else {
        roots.push(node);
      }
    }

    return roots;
  }
}
