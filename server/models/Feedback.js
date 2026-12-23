import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const feedbackSchema = new mongoose.Schema(
  {
    ticket: { type: ObjectId, ref: 'Ticket', required: true, unique: true },
    customer: { type: ObjectId, ref: 'User', required: true },
    employee: { type: ObjectId, ref: 'User', required: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
    },
    review: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

feedbackSchema.index({ employee: 1 });

export default mongoose.model('Feedback', feedbackSchema);