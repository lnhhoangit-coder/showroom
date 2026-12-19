export const modules = [
  ['dashboard', 'Dashboard'], ['products', 'Sản phẩm'], ['categories', 'Danh mục'],
  ['inventory', 'Kho'], ['receipts', 'Nhập'], ['issues', 'Xuất'], ['lots', 'LOT & HSD'],
  ['suppliers', 'Nhà cung cấp'], ['orders', 'Đơn hàng'], ['pos', 'POS'],
  ['customers', 'Khách hàng'], ['dealers', 'Đại lý & B2B'], ['debts', 'Công nợ'],
  ['cash', 'Thu chi'], ['reports', 'Báo cáo'], ['promotions', 'Khuyến mãi'],
  ['banners', 'Banner'], ['posts', 'Tin tức'], ['appearance', 'Giao diện'],
  ['employees', 'Nhân viên'], ['permissions', 'Phân quyền'], ['audit', 'Nhật ký'],
  ['settings', 'Cài đặt'], ['backup', 'Sao lưu'],
];

const sku = ['sku', 'Mã SKU'];
const qty = ['qty', 'Số lượng', 'number'];
const lot = ['lot', 'Số lô'];
const amount = ['amount', 'Số tiền (₫)', 'number'];
const note = ['note', 'Ghi chú', 'textarea'];
export const businessFields = {
  receipts: [sku, qty, lot, ['expiry', 'Hạn sử dụng', 'date'], ['supplier', 'Nhà cung cấp'], note],
  issues: [sku, qty, lot, note],
  lots: [sku, lot, ['qty', 'Tồn theo lô', 'number'], ['expiry', 'Hạn sử dụng', 'date']],
  suppliers: [['name', 'Tên nhà cung cấp'], ['phone', 'Điện thoại'], ['email', 'Email'], note],
  dealers: [['name', 'Tên đại lý'], ['phone', 'Điện thoại'], ['email', 'Email'], ['tax', 'Mã số thuế'], note],
  debts: [['name', 'Đối tác'], ['kind', 'Loại', 'select', ['Phải thu', 'Phải trả']], amount, ['paid', 'Đã thanh toán (₫)', 'number'], ['due', 'Đến hạn', 'date'], note],
  cash: [['kind', 'Loại', 'select', ['Thu', 'Chi']], amount, ['name', 'Nội dung'], note],
  permissions: [['name', 'Tên vai trò'], ['modules', 'Mã module được sửa, phân cách bằng dấu phẩy'], ['active', 'Hoạt động', 'boolean']],
  audit: [['action', 'Thao tác'], ['area', 'Module'], ['record', 'Bản ghi'], ['createdAt', 'Thời điểm']],
};

export const readOnly = new Set(['inventory', 'lots', 'audit']);
export const appendOnly = new Set(['receipts', 'issues']);
export const publicAreas = ['products', 'categories', 'banners', 'posts', 'appearance', 'settings'];

export function applyStock(data, area, record) {
  const product = data.products.find(item => item.sku === record.sku);
  if (!product || !Number.isSafeInteger(record.qty) || record.qty < 1 || !record.lot) {
    throw Error('Cần SKU hợp lệ, số lô và số lượng nguyên dương.');
  }
  let batch = data.lots.find(item => item.sku === record.sku && item.lot === record.lot);
  if (area === 'receipts') {
    if (!record.expiry || (batch && batch.expiry !== record.expiry)) throw Error('Kiểm tra hạn sử dụng của lô.');
    if (!batch) {
      batch = { id: crypto.randomUUID(), sku: record.sku, lot: record.lot, expiry: record.expiry, qty: 0 };
      data.lots.push(batch);
    }
    batch.qty += record.qty;
  } else {
    if (!batch || batch.qty < record.qty || product.stock < record.qty) throw Error('Tồn lô không đủ.');
    batch.qty -= record.qty;
  }
  product.stock = Number(product.stock || 0) + (area === 'receipts' ? record.qty : -record.qty);
}

export function fulfil(data, order, channel, today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })) {
  const quantities = new Map();
  for (const line of order.lines) {
    if (!Number.isSafeInteger(line.qty) || line.qty < 1) throw Error('Số lượng không hợp lệ.');
    quantities.set(line.id, (quantities.get(line.id) || 0) + line.qty);
  }
  if (!quantities.size || !order.customer?.trim()) throw Error('Cần khách hàng và sản phẩm.');
  const lines = [];
  const allocations = [];
  for (const [id, qty] of quantities) {
    const p = data.products.find(row => row.id === id && row.active && !row.test);
    if (!p || p.stock < qty) throw Error('Sản phẩm không còn đủ tồn.');
    let remaining = qty;
    const batches = data.lots.filter(row => row.sku === p.sku && row.expiry >= today && row.qty > 0)
      .sort((a, b) => a.expiry.localeCompare(b.expiry));
    for (const batch of batches) {
      const used = Math.min(remaining, batch.qty);
      if (used) allocations.push({ sku: p.sku, lot: batch.lot, qty: used });
      remaining -= used;
    }
    if (remaining) throw Error('Tồn lô còn hạn không đủ.');
    lines.push({ id, sku: p.sku, name: p.name, price: p.price, qty });
  }
  const subtotal = lines.reduce((total, item) => total + item.price * item.qty, 0);
  const promotion = order.promo ? data.promotions.find(row => row.active && row.code.toUpperCase() === order.promo.trim().toUpperCase()) : null;
  if (order.promo && !promotion) throw Error('Mã khuyến mãi không hợp lệ.');
  const discount = Math.round(subtotal * Number(promotion?.percent || 0) / 100);
  const createdAt = new Date().toISOString();
  const id = crypto.randomUUID();
  const result = { id, code: 'TM-' + id.slice(0, 8).toUpperCase(), channel,
    customer: order.customer.trim(), note: order.note || '', lines, subtotal, discount, total: subtotal - discount,
    status: channel === 'POS' ? 'Hoàn thành' : 'Mới', createdAt, allocations };
  if (channel === 'POS') result.completedAt = createdAt;
  for (const allocation of allocations) {
    applyStock(data, 'issues', allocation);
    data.issues.push({ ...allocation, id: crypto.randomUUID(), note: result.code, createdAt });
  }
  if (channel === 'POS' && result.total > 0) data.cash.push({ id: crypto.randomUUID(), kind: 'Thu', name: result.code, amount: result.total, createdAt });
  data.orders.push(result);
  return result;
}

export function cancel(data, order) {
  const returnable = ['Mới', 'Đang xử lý'];
  if (!returnable.includes(order.status)) throw Error('Chỉ hủy đơn mới hoặc đang xử lý.');
  for (const allocation of order.allocations || []) {
    const batch = data.lots.find(row => row.sku === allocation.sku && row.lot === allocation.lot);
    const restored = { ...allocation, expiry: batch?.expiry, note: 'Hoàn tồn ' + order.code };
    applyStock(data, 'receipts', restored);
    data.receipts.push({ ...restored, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
  }
}
