import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';

// Counts tickets per value of a field, listing every option even when it is 0
async function countBy(field, match, options) {
  const rows = await Ticket.aggregate([{ $match: match }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(options.map((option) => [option, 0]));
  rows.forEach((row) => (counts[row._id] = row.count));
  return counts;
}

async function ticketStats(match) {
  const [byStatus, byPriority] = await Promise.all([
    countBy('status', match, Object.keys(Ticket.TRANSITIONS)),
    countBy('priority', match, Ticket.PRIORITIES),
  ]);
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  return { total, byStatus, byPriority };
}

const overdue = (match) =>
  Ticket.countDocuments({
    ...match,
    dueDate: { $lt: new Date() },
    status: { $nin: ['resolved', 'closed', 'cancelled'] },
  });

async function rating(match) {
  const [row] = await Feedback.aggregate([
    { $match: match },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return row ? { average: Number(row.average.toFixed(2)), count: row.count } : { average: null, count: 0 };
}

export async function getStats(user) {
  if (user.role === 'customer') {
    return { tickets: await ticketStats({ createdBy: user._id }) };
  }

  if (user.role === 'employee') {
    const mine = { assignedTo: user._id };
    const [tickets, overdueCount, feedback] = await Promise.all([
      ticketStats(mine),
      overdue(mine),
      rating({ employee: user._id }),
    ]);
    return { tickets, overdue: overdueCount, feedback };
  }

  const [tickets, overdueCount, feedback, customers, employees, byCategory] = await Promise.all([
    ticketStats({}),
    overdue({}),
    rating({}),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'employee', isActive: true }),
    Ticket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: '$category' },
      { $project: { _id: 0, name: '$category.name', count: 1 } },
      { $sort: { count: -1 } },
    ]),
  ]);
  return { tickets, overdue: overdueCount, feedback, users: { customers, employees }, byCategory };
}