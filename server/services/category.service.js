import Category from '../models/Category.js';
import Ticket from '../models/Ticket.js';
import AppError from '../utils/AppError.js';
import { getPagination, buildMeta } from '../utils/pagination.js';

async function findCategory(id) {
  const category = await Category.findById(id);
  if (!category) throw new AppError('Category not found', 404);
  return category;
}

export async function listCategories(query, user) {
  const { page, limit, skip } = getPagination(query);
  // Admins see everything; others only see categories they can use
  const filter = user.role === 'admin' ? {} : { isActive: true };

  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);
  return { categories, meta: buildMeta(page, limit, total) };
}

export const createCategory = (data, user) => Category.create({ ...data, createdBy: user._id });

export async function updateCategory(id, changes) {
  const category = await findCategory(id);
  category.set(changes);
  return category.save();
}

// Deactivate if tickets use it, otherwise delete
export async function removeCategory(id) {
  const category = await findCategory(id);

  if (await Ticket.exists({ category: id })) {
    category.isActive = false;
    await category.save();
    return 'Category is used by tickets, so it was deactivated';
  }
  await category.deleteOne();
  return 'Category deleted';
}