import mongoose from 'mongoose';

const { ObjectId, Mixed } = mongoose.Schema.Types;

const ACTIONS = [
  'created', 'updated', 'cancelled', 'assigned', 'status_changed', 'priority_changed',
  'reopened', 'resolved', 'closed',
];

const ticketHistorySchema = new mongoose.Schema(
  {
    ticket: { type: ObjectId, ref: 'Ticket', required: true },
    action: { type: String, enum: ACTIONS, required: true },
    performedBy: { type: ObjectId, ref: 'User', required: true },
    oldValue: Mixed,
    newValue: Mixed,
    description: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ticketHistorySchema.index({ ticket: 1, createdAt: -1 });

export default mongoose.model('TicketHistory', ticketHistorySchema);