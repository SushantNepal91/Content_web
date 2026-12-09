import mongoose, { Schema, Document } from 'mongoose';

export interface IArticleReviewDocument extends Document {
  article: mongoose.Types.ObjectId;
  reviewer: mongoose.Types.ObjectId;
  action: 'submitted' | 'approved' | 'rejected' | 'changes_requested' | 'published';
  notes?: string;
  createdAt: Date;
}

const ArticleReviewSchema = new Schema<IArticleReviewDocument>(
  {
    article: {
      type: Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
    },
    reviewer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: ['submitted', 'approved', 'rejected', 'changes_requested', 'published'],
      required: true,
    },
    notes: {
      type: String,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

ArticleReviewSchema.index({ article: 1, createdAt: -1 });
ArticleReviewSchema.index({ reviewer: 1 });

const ArticleReview =
  mongoose.models.ArticleReview ||
  mongoose.model<IArticleReviewDocument>('ArticleReview', ArticleReviewSchema);

export default ArticleReview;
