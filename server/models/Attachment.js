const mongoose = require('mongoose');

const { ObjectId } = mongoose.Schema.Types;

const attachmentSchema = new mongoose.Schema(
  {
    ticket: { type: ObjectId, ref: 'Ticket', required: true },
    uploadedBy: { type: ObjectId, ref: 'User', required: true },
    fileName: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String, required: true }, // Cloudinary ID, needed to delete
    fileType: {
      type: String,
      required: true,
      enum: ['image/jpeg', 'image/png', 'application/pdf'],
    },
    fileSize: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

attachmentSchema.index({ ticket: 1 });

module.exports = mongoose.model('Attachment', attachmentSchema);