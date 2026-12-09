import mongoose, { Schema, Document } from 'mongoose';

export interface IMediaDocument extends Document {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  width?: number;
  height?: number;
  alt?: string;
  caption?: string;
  uploadedBy: mongoose.Types.ObjectId;
  usedIn: string[];
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMediaDocument>(
  {
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    thumbnailUrl: String,
    mediumUrl: String,
    width: Number,
    height: Number,
    alt: {
      type: String,
      maxlength: 300,
    },
    caption: {
      type: String,
      maxlength: 500,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    usedIn: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

MediaSchema.index({ uploadedBy: 1 });
MediaSchema.index({ mimeType: 1 });
MediaSchema.index({ createdAt: -1 });
MediaSchema.index({ originalName: 'text', alt: 'text', caption: 'text' });

const Media =
  mongoose.models.Media || mongoose.model<IMediaDocument>('Media', MediaSchema);

export default Media;
