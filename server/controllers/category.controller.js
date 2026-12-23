import * as service from '../services/category.service.js';

export async function getCategories(req, res) {
  const { categories, meta } = await service.listCategories(req.data, req.user);
  res.json({ success: true, message: 'Categories', data: { categories }, meta });
}

export async function createCategory(req, res) {
  const category = await service.createCategory(req.data, req.user);
  res.status(201).json({ success: true, message: 'Category created', data: { category } });
}

export async function updateCategory(req, res) {
  const { id, ...changes } = req.data;
  const category = await service.updateCategory(id, changes);
  res.json({ success: true, message: 'Category updated', data: { category } });
}

export async function deleteCategory(req, res) {
  const message = await service.removeCategory(req.data.id);
  res.json({ success: true, message });
}