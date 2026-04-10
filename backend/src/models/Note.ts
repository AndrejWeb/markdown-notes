import mongoose, { Schema, Document, Types } from 'mongoose';

export interface INote extends Document {
  userId: Types.ObjectId;
  folderId: Types.ObjectId | null;
  title: string;
  content: string;
  excerpt: string;
  tags: Types.ObjectId[];
  isPinned: boolean;
  isFavorite: boolean;
  isTrashed: boolean;
  trashedAt: Date | null;
  wordCount: number;
  lastEditedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    folderId: { type: Schema.Types.ObjectId, ref: 'Folder', default: null },
    title: { type: String, required: true, default: 'Untitled' },
    content: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    tags: [{ type: Schema.Types.ObjectId, ref: 'Tag' }],
    isPinned: { type: Boolean, default: false },
    isFavorite: { type: Boolean, default: false },
    isTrashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    wordCount: { type: Number, default: 0 },
    lastEditedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

noteSchema.index({ title: 'text', content: 'text' });
noteSchema.index({ userId: 1, folderId: 1 });
noteSchema.index({ userId: 1, isTrashed: 1 });

export const Note = mongoose.model<INote>('Note', noteSchema);
