import { blank } from './model.js';
import { applyStock, appendOnly, readOnly, cancel, fulfil, publicAreas } from './business.js';
import { auth, db } from './firebase-client.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  collection, doc, getDoc, getDocs, onSnapshot, query, runTransaction, setDoc, where,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const ADMIN_EMAIL = 'lnhhoangit@gmail.com';
const state = blank();
const publicCollections = new Set(publicAreas);
const authReady = new Promise(resolve => onAuthStateChanged(auth, resolve));

function isAdmin() {
  return auth.currentUser?.email?.toLowerCase() === ADMIN_EMAIL
    && auth.currentUser?.emailVerified === true;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, normalize(value[key])]));
}

function same(a, b) {
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

function changesBetween(before, after) {
  const changes = [];
  for (const area of Object.keys(after)) {
    const oldRows = new Map((before[area] || []).map(row => [row.id, row]));
    const newRows = new Map((after[area] || []).map(row => [row.id, row]));
    for (const [id, row] of newRows) {
      if (!oldRows.has(id) || !same(oldRows.get(id), row)) changes.push({ area, id, row });
    }
    for (const id of oldRows.keys()) {
      if (!newRows.has(id)) changes.push({ area, id, deleted: true });
    }
  }
  return changes;
}

async function commit(action, area, change) {
  if (!isAdmin()) throw Error('Đăng nhập tài khoản quản trị để lưu dữ liệu.');
  const before = clone(state);
  const after = clone(state);
  const result = change(after);
  const audit = {
    id: crypto.randomUUID(), action, area,
    record: result?.id || '', createdAt: new Date().toISOString(),
  };
  after.audit.unshift(audit);
  const changes = changesBetween(before, after);
  const refs = changes.map(change => doc(db, change.area, change.id));

  await runTransaction(db, async transaction => {
    const snapshots = [];
    for (const ref of refs) snapshots.push(await transaction.get(ref));
    for (let index = 0; index < changes.length; index++) {
      const change = changes[index];
      const current = snapshots[index].exists() ? { ...snapshots[index].data(), id: snapshots[index].id } : null;
      const previous = before[change.area].find(row => row.id === change.id) || null;
      if (!same(current, previous)) throw Error('Dữ liệu vừa thay đổi ở phiên khác. Tải lại trang rồi thử lại.');
    }
    for (let index = 0; index < changes.length; index++) {
      const change = changes[index];
      if (change.deleted) transaction.delete(refs[index]);
      else transaction.set(refs[index], change.row);
    }
  });

  for (const key of Object.keys(state)) state[key] = after[key];
  return result;
}

function watch(area, fn, fail) {
  if (!Object.hasOwn(state, area)) {
    fail?.(Error('Module dữ liệu không hợp lệ.'));
    return () => {};
  }
  if (!isAdmin() && !publicCollections.has(area)) {
    fail?.(Error('Module này chỉ dành cho quản trị.'));
    return () => {};
  }

  const base = collection(db, area);
  const target = !isAdmin() && ['products', 'banners', 'posts'].includes(area)
    ? query(base, where('active', '==', true))
    : base;
  return onSnapshot(target, snapshot => {
    const rows = snapshot.docs.map(item => ({ ...item.data(), id: item.id }));
    state[area] = rows;
    fn(rows);
  }, error => fail?.(error));
}

function save(data, area, id, fields) {
  const rows = data[area];
  const old = rows.find(row => row.id === id);
  const row = { ...fields, id };
  if (readOnly.has(area) || (appendOnly.has(area) && old)) throw Error('Không sửa trực tiếp chứng từ đã ghi.');
  if (appendOnly.has(area)) applyStock(data, area, row);
  if (area === 'products') {
    row.sku = row.sku?.trim().toUpperCase();
    if (!row.sku || rows.some(other => other.id !== id && other.sku === row.sku)) throw Error('Mã SKU trống hoặc đã tồn tại.');
    if (old && row.sku !== old.sku && data.lots.some(lot => lot.sku === old.sku)) throw Error('SKU đã có lịch sử lô.');
    row.stock = old?.stock || 0;
  }
  if (area === 'orders' && old?.allocations?.length) {
    if (old.status === 'Đã hủy' && row.status !== old.status) throw Error('Đơn đã hủy không thể mở lại.');
    if (row.status === 'Đã hủy' && old.status !== row.status) cancel(data, old);
    row.total = old.total;
  }
  if (area === 'debts' && (row.amount < 1 || row.paid > row.amount)) throw Error('Kiểm tra số tiền và số đã thanh toán.');
  if (area === 'cash' && row.amount < 1) throw Error('Số tiền phải lớn hơn 0.');
  data[area] = [...rows.filter(other => other.id !== id), row];
  return row;
}

async function checkout(order, channel = 'Website') {
  if (channel === 'Website') {
    const user = auth.currentUser;
    if (!user) throw Error('Đăng nhập tài khoản khách hàng trước khi gửi đơn.');
    const lines = [];
    const quantities = new Map();
    for (const line of order.lines || []) {
      if (!Number.isSafeInteger(line.qty) || line.qty < 1) throw Error('Số lượng không hợp lệ.');
      quantities.set(line.id, (quantities.get(line.id) || 0) + line.qty);
    }
    for (const [id, qty] of quantities) {
      const product = state.products.find(row => row.id === id && row.active && !row.test);
      if (!product || Number(product.stock || 0) < qty) throw Error('Sản phẩm không còn đủ tồn.');
      lines.push({ id, sku: product.sku, name: product.name, price: Number(product.price || 0), qty });
    }
    if (!lines.length || !order.customer?.trim()) throw Error('Cần tên khách hàng và sản phẩm.');
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
    const promotionRows = order.promo
      ? (await getDocs(query(collection(db, 'promotions'), where('active', '==', true))))
        .docs.map(item => ({ ...item.data(), id: item.id }))
      : [];
    const promotion = promotionRows.find(row => row.code?.toUpperCase() === order.promo?.trim().toUpperCase());
    if (order.promo && !promotion) throw Error('Mã khuyến mãi không hợp lệ.');
    const discount = Math.round(subtotal * Number(promotion?.percent || 0) / 100);
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const result = {
      id, uid: user.uid, code: 'TM-' + id.slice(0, 8).toUpperCase(), channel: 'Website',
      customer: order.customer.trim(), note: order.note || '', lines, subtotal, discount,
      total: subtotal - discount, status: 'Mới', createdAt,
    };
    await setDoc(doc(db, 'orders', id), result);
    return result;
  }
  if (!isAdmin()) throw Error('Chỉ quản trị viên được ghi nhận bán tại POS.');
  return commit('Tạo đơn', channel, data => fulfil(data, order, channel));
}

async function loadCart() {
  const user = auth.currentUser || await authReady;
  if (!user) return {};
  const snapshot = await getDoc(doc(db, 'carts', user.uid));
  return snapshot.exists() && snapshot.data().items && typeof snapshot.data().items === 'object'
    ? snapshot.data().items
    : {};
}

async function saveCart(items) {
  const user = auth.currentUser || await authReady;
  if (!user) return;
  await setDoc(doc(db, 'carts', user.uid), { items, updatedAt: new Date().toISOString() });
}

export const api = {
  listen: fn => fn(auth.currentUser || null),
  login: async () => { throw Error('Dùng màn hình đăng nhập quản trị.'); },
  logout: async () => { throw Error('Dùng màn hình đăng nhập quản trị.'); },
  role: async () => ({ role: isAdmin() ? 'admin' : '', active: isAdmin() }),
  list: area => state[area] || [],
  watch,
  save: (area, id, fields) => commit('Lưu', area, data => save(data, area, id, fields)),
  append: (area, rows) => commit('Nhập danh sách', area, data => {
    for (const row of rows) save(data, area, crypto.randomUUID(), {
      ...row, sku: row.sku || 'TEST-' + crypto.randomUUID().slice(0, 8),
    });
  }),
  remove: (area, id) => commit('Xóa', area, data => {
    if (readOnly.has(area) || appendOnly.has(area) || area === 'orders') throw Error('Bản ghi có lịch sử cần giữ lại.');
    if (area === 'products' && data.lots.some(row => row.sku === data.products.find(p => p.id === id)?.sku)) {
      throw Error('Sản phẩm đã có lịch sử kho.');
    }
    data[area] = data[area].filter(row => row.id !== id);
    return { id };
  }),
  checkout,
  loadCart,
  saveCart,
};
