export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  PRODUCT_MANAGER: 'product_manager',
  ORDER_MANAGER: 'order_manager',
  INVENTORY_MANAGER: 'inventory_manager',
  SUPPORT: 'support',
  CUSTOMER: 'customer',
};

const matrix = {
  dashboard: ['super_admin', 'product_manager', 'order_manager', 'inventory_manager', 'support'],
  products: ['super_admin', 'product_manager'],
  inventory: ['super_admin', 'product_manager', 'inventory_manager'],
  brands: ['super_admin', 'product_manager'],
  collections: ['super_admin', 'product_manager'],
  cms: ['super_admin', 'product_manager'],
  orders: ['super_admin', 'order_manager'],
  orders_read: ['super_admin', 'order_manager', 'support'],
  customers: ['super_admin', 'support'],
  customers_read: ['super_admin', 'order_manager', 'support'],
  coupons: ['super_admin'],
  reviews: ['super_admin', 'product_manager', 'support'],
  settings: ['super_admin'],
  staff: ['super_admin'],
};

export function can(role, permission) {
  return (matrix[permission] || []).includes(role);
}

export function isStaff(role) {
  return role && role !== ROLES.CUSTOMER;
}
