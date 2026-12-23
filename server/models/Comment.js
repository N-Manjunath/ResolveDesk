import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const commentSchema = new mongoose.Schema(
  {
    ticket: { type: ObjectId, ref: 'Ticket', required: true },
    user: { type: ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    // Filter these out of every query made for a customer
    isInternal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

commentSchema.index({ ticket: 1, createdAt: 1 });

export default mongoose.model('Comment', commentSchema);