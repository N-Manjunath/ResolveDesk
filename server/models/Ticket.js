import mongoose from 'mongoose';
import crypto from 'crypto';

const { ObjectId } = mongoose.Schema.Types;

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

// Allowed status changes. Who may make each one is checked in the service layer.
const TRANSITIONS = {
  open: ['assigned', 'cancelled'],
  assigned: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'assigned'], // 'assigned' = reassignment,
  resolved: ['closed', 'reopened'],
  reopened: ['assigned', 'in_progress'],
  closed: [],
  cancelled: [],
};

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
      immutable: true,
      default: () =>
        `TKT-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: ObjectId, ref: 'Category', required: true },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    status: { type: String, enum: Object.keys(TRANSITIONS), default: 'open' },
    createdBy: { type: ObjectId, ref: 'User', required: true, immutable: true },
    assignedTo: { type: ObjectId, ref: 'User', default: null },
    assignedAt: Date,
    dueDate: Date,
    resolution: { type: String, trim: true, maxlength: 5000 },
    resolvedAt: Date,
    closedAt: Date,
    reopenedCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, optimisticConcurrency: true }
);

ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ category: 1 });
ticketSchema.index({ title: 'text', description: 'text' });

ticketSchema.methods.canTransitionTo = function (next) {
  return TRANSITIONS[this.status].includes(next);
};

ticketSchema.statics.PRIORITIES = PRIORITIES;
ticketSchema.statics.TRANSITIONS = TRANSITIONS;

export default mongoose.model('Ticket', ticketSchema);