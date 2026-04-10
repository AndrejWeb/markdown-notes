import mongoose from 'mongoose';
import { Tag } from '../models/Tag';
import { Note } from '../models/Note';

export class TagService {
  static async getTags(userId: string): Promise<any[]> {
    const tags = await Tag.find({ userId }).sort({ name: 1 }).lean();
    const userObjId = new mongoose.Types.ObjectId(userId);

    const counts = await Note.aggregate([
      { $match: { userId: userObjId, isTrashed: false } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
    ]);

    const countMap = new Map<string, number>();
    for (const c of counts) {
      countMap.set(c._id.toString(), c.count);
    }

    return tags.map((tag) => ({
      ...tag,
      noteCount: countMap.get(tag._id.toString()) || 0,
    }));
  }

  static async createTag(userId: string, name: string, color?: string) {
    return Tag.create({ userId, name, ...(color && { color }) });
  }

  static async updateTag(tagId: string, userId: string, data: { name?: string; color?: string }) {
    const tag = await Tag.findOneAndUpdate(
      { _id: tagId, userId },
      data,
      { new: true, runValidators: true }
    );
    if (!tag) {
      const err: any = new Error('Tag not found');
      err.statusCode = 404;
      throw err;
    }
    return tag;
  }

  static async deleteTag(tagId: string, userId: string) {
    const tag = await Tag.findOneAndDelete({ _id: tagId, userId });
    if (!tag) {
      const err: any = new Error('Tag not found');
      err.statusCode = 404;
      throw err;
    }

    // Remove tag from all notes
    await Note.updateMany(
      { userId, tags: tag._id },
      { $pull: { tags: tag._id } }
    );

    return { message: 'Tag deleted successfully' };
  }

  static async addTagToNote(noteId: string, tagId: string, userId: string) {
    const [note, tag] = await Promise.all([
      Note.findOne({ _id: noteId, userId }),
      Tag.findOne({ _id: tagId, userId }),
    ]);

    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    if (!tag) {
      const err: any = new Error('Tag not found');
      err.statusCode = 404;
      throw err;
    }

    if (!note.tags.some((t) => t.toString() === tagId)) {
      note.tags.push(new mongoose.Types.ObjectId(tagId) as any);
      await note.save();
    }

    return note.populate('tags');
  }

  static async removeTagFromNote(noteId: string, tagId: string, userId: string) {
    const note = await Note.findOneAndUpdate(
      { _id: noteId, userId },
      { $pull: { tags: new mongoose.Types.ObjectId(tagId) } },
      { new: true }
    ).populate('tags');

    if (!note) {
      const err: any = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    return note;
  }
}
