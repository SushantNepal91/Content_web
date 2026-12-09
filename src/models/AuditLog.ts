import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLogDocument extends Document {
  user: mongoose.Types.ObjectId;
  action: string;
  target: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLogDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'article.created',
        'article.updated',
        'article.published',
        'article.deleted',
        'article.archived',
        'user.created',
        'user.updated',
        'user.deleted',
        'category.created',
        'category.updated',
        'category.deleted',
        'tag.created',
        'tag.deleted',
        'media.uploaded',
        'media.deleted',
        'settings.updated',
        'auth.login',
        'auth.logout',
      ],
    },
    target: {
      type: String,
      required: true,
    },
    targetId: String,
    details: String,
    ipAddress: String,
  },
  {
    timestamps: true,
  }
);

AuditLogSchema.index({ user: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ createdAt: -1 });

const AuditLog =
  mongoose.models.AuditLog ||
  mongoose.model<IAuditLogDocument>('AuditLog', AuditLogSchema);

export default AuditLog;
