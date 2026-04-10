import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IFolder extends Document {
  userId: Types.ObjectId;
  name: string;
  parentId: Types.ObjectId | null;
  icon: string;
  color: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

const folderSchema = new Schema<IFolder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Folder', default: null },
    icon: { type: String, default: '📁' },
    color: { type: String, default: '#6366f1' },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);

folderSchema.index({ userId: 1, parentId: 1 });

export const Folder = mongoose.model<IFolder>('Folder', folderSchema);
