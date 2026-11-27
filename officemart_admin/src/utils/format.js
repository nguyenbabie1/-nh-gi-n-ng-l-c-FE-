import { categoryNames } from '../data/sample.js';

export function formatPrice(price) {
  const num = Number(price);
  if (Number.isNaN(num)) return '0 ₫';
  return `${new Intl.NumberFormat('vi-VN').format(num)} ₫`;
}

export function getCategoryName(categoryId) {
  return categoryNames[categoryId] || categoryId || '—';
}

export function getStatusLabel(status) {
  return status === 'active' ? 'Đang bán' : 'Ngừng bán';
}
