import mongoose from 'mongoose';
import { Note } from '../models/Note';
import { Folder } from '../models/Folder';
import { Tag } from '../models/Tag';

function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '') // code blocks
    .replace(/`[^`]*`/g, '')        // inline code
    .replace(/!\[.*?\]\(.*?\)/g, '') // images
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1') // links → text
    .replace(/#{1,6}\s?/g, '')       // headers
    .replace(/[*_~]{1,3}/g, '')      // bold/italic/strikethrough
    .replace(/>\s?/g, '')            // blockquotes
    .replace(/[-+*]\s/g, '')         // unordered list
    .replace(/\d+\.\s/g, '')         // ordered list
    .replace(/\|/g, '')              // tables
    .replace(/-{3,}/g, '')           // horizontal rules
    .replace(/\n{2,}/g, ' ')        // multiple newlines
    .replace(/\n/g, ' ')            // newlines
    .trim();
}

function computeWordCount(text: string): number {
  const plain = stripMarkdown(text);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

interface NoteFilters {
  folderId?: string | null;
  tag?: string;
  search?: string;
  isPinned?: boolean;
  isFavorite?: boolean;
  isTrashed?: boolean;
  sortBy?: 'updatedAt' | 'createdAt' | 'title' | 'lastEditedAt';
  page?: number;
  limit?: number;
}

export class NoteService {
  static async getNotes(userId: string, filters: NoteFilters) {
    const query: any = { userId };

    if (filters.isTrashed !== undefined) {
      query.isTrashed = filters.isTrashed;
    } else {
      query.isTrashed = false;
    }

    if (filters.folderId !== undefined) {
      query.folderId = filters.folderId;
    }
    if (filters.tag) {
      if (!/^[0-9a-fA-F]{24}$/.test(filters.tag)) {
        const err: any = new Error('Invalid tag ID format');
        err.statusCode = 400;
        throw err;
      }
      query.tags = new mongoose.Types.ObjectId(filters.tag);
    }
    if (filters.isPinned !== undefined) {
      query.isPinned = filters.isPinned;
    }
    if (filters.isFavorite !== undefined) {
      query.isFavorite = filters.isFavorite;
    }
    if (filters.search) {
      const sanitized = filters.search.substring(0, 200);
      query.$text = { $search: sanitized };
    }

    const page = Math.max(filters.page || 1, 1);
    const limit = Math.min(Math.max(filters.limit || 20, 1), 100);
    const skip = (page - 1) * limit;

    const sortBy = filters.sortBy || 'lastEditedAt';
    const sortOrder = sortBy === 'title' ? 1 : -1;
    const sort: any = { isPinned: -1, [sortBy]: sortOrder };

    const [notes, total] = await Promise.all([
      Note.find(query)
        .populate('tags')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Note.countDocuments(query),
    ]);

    return {
      notes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async createNote(userId: string, folderId?: string | null, title?: string) {
    return Note.create({
      userId,
      folderId: folderId || null,
      title: title || 'Untitled',
      lastEditedAt: new Date(),
    });
  }

  static async getNote(noteId: string, userId: string) {
    const note = await Note.findOne({ _id: noteId, userId }).populate('tags');
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    return note;
  }

  static async updateNote(
    noteId: string,
    userId: string,
    data: {
      title?: string;
      content?: string;
      folderId?: string | null;
      tags?: string[];
      isPinned?: boolean;
      isFavorite?: boolean;
    }
  ) {
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    if (data.title !== undefined) note.title = data.title;
    if (data.folderId !== undefined) note.folderId = data.folderId as any;
    if (data.tags !== undefined) note.tags = data.tags.map((t) => new mongoose.Types.ObjectId(t)) as any;
    if (data.isPinned !== undefined) note.isPinned = data.isPinned;
    if (data.isFavorite !== undefined) note.isFavorite = data.isFavorite;

    if (data.content !== undefined) {
      note.content = data.content;
      note.excerpt = stripMarkdown(data.content).substring(0, 200);
      note.wordCount = computeWordCount(data.content);
      note.lastEditedAt = new Date();
    }

    await note.save();
    return note.populate('tags');
  }

  static async deleteNote(noteId: string, userId: string) {
    const note = await Note.findOneAndUpdate(
      { _id: noteId, userId },
      { isTrashed: true, trashedAt: new Date() },
      { new: true }
    );
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    return note;
  }

  static async restoreNote(noteId: string, userId: string) {
    const note = await Note.findOneAndUpdate(
      { _id: noteId, userId, isTrashed: true },
      { isTrashed: false, trashedAt: null },
      { new: true }
    );
    if (!note) {
      const err: any = new Error('Note not found or not in trash');
      err.statusCode = 404;
      throw err;
    }
    return note;
  }

  static async permanentDelete(noteId: string, userId: string) {
    const note = await Note.findOneAndDelete({ _id: noteId, userId });
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    return { message: 'Note permanently deleted' };
  }

  static async emptyTrash(userId: string) {
    const result = await Note.deleteMany({ userId, isTrashed: true });
    return { message: `${result.deletedCount} notes permanently deleted` };
  }

  static async duplicateNote(noteId: string, userId: string) {
    const original = await Note.findOne({ _id: noteId, userId });
    if (!original) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    return Note.create({
      userId,
      folderId: original.folderId,
      title: `Copy of ${original.title}`,
      content: original.content,
      excerpt: original.excerpt,
      tags: original.tags,
      wordCount: original.wordCount,
      lastEditedAt: new Date(),
    });
  }

  static async moveNote(noteId: string, userId: string, folderId: string | null) {
    const note = await Note.findOneAndUpdate(
      { _id: noteId, userId },
      { folderId },
      { new: true }
    );
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    return note;
  }

  static async togglePin(noteId: string, userId: string) {
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    note.isPinned = !note.isPinned;
    await note.save();
    return note;
  }

  static async toggleFavorite(noteId: string, userId: string) {
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    note.isFavorite = !note.isFavorite;
    await note.save();
    return note;
  }

  static async getStats(userId: string) {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const [totalNotes, totalFolders, totalTags, favoriteCount, trashCount, notesByFolder, recentlyEdited] =
      await Promise.all([
        Note.countDocuments({ userId: userObjId, isTrashed: false }),
        Folder.countDocuments({ userId: userObjId }),
        Tag.countDocuments({ userId: userObjId }),
        Note.countDocuments({ userId: userObjId, isFavorite: true, isTrashed: false }),
        Note.countDocuments({ userId: userObjId, isTrashed: true }),
        Note.aggregate([
          { $match: { userId: userObjId, isTrashed: false } },
          { $group: { _id: '$folderId', count: { $sum: 1 } } },
        ]),
        Note.find({ userId, isTrashed: false })
          .sort({ lastEditedAt: -1 })
          .limit(5)
          .select('title lastEditedAt folderId'),
      ]);

    return { totalNotes, totalFolders, totalTags, favoriteCount, trashCount, notesByFolder, recentlyEdited };
  }
}
