import { button, download, money, node } from './model.js';

function field(parent, title, input) {
  const label = node('label', title);
  label.append(input);
  parent.append(label);
  return input;
}

export function salesForm(products, api, pos, basket = [], done = () => {}) {
  const form = node('form', undefined, 'panel');
  const lines = new Map(basket.map(line => [line.id, line.qty]));
  const summary = node('ul');
  const status = node('p');
  status.setAttribute('role', 'status');
  const customer = field(form, 'Tên khách hàng thử nghiệm', node('input'));
  customer.required = true;
  customer.maxLength = 100;
  const promo = field(form, 'Mã khuyến mãi', node('input'));
  const note = field(form, 'Ghi chú', node('textarea'));
  const submit = node('button', pos ? 'Ghi nhận bán tại POS' : 'Gửi đơn hàng TEST', 'primary');
  submit.type = 'submit';
  const show = () => {
    summary.replaceChildren();
    let total = 0;
    for (const [id, qty] of lines) {
      const product = products.find(row => row.id === id);
      if (!product) continue;
      total += Number(product.price) * qty;
      const item = node('li', product.name + ' × ' + qty);
      if (pos) item.append(button('Bỏ', () => { lines.delete(id); show(); }));
      summary.append(item);
    }
    if (pos) summary.append(node('li', 'Tạm tính ' + money(total)));
    submit.disabled = !lines.size;
  };
  if (pos) {
    const picker = field(form, 'Sản phẩm', node('select'));
    for (const row of products.filter(row => row.active && !row.test && row.stock > 0)) {
      const option = node('option', row.name + ' · ' + money(row.price));
      option.value = row.id;
      picker.append(option);
    }
    const quantity = field(form, 'Số lượng', node('input'));
    Object.assign(quantity, { type: 'number', min: '1', value: '1', step: '1' });
    form.append(button('Thêm vào đơn', () => {
      const value = Number(quantity.value);
      if (!picker.value || !Number.isSafeInteger(value) || value < 1) return;
      lines.set(picker.value, (lines.get(picker.value) || 0) + value);
      show();
    }));
  }
  form.append(summary, submit, status);
  form.onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const order = await api.checkout({
        customer: customer.value, promo: promo.value, note: note.value,
        lines: [...lines].map(([id, qty]) => ({ id, qty })),
      }, pos ? 'POS' : 'Website');
      lines.clear();
      form.reset();
      done(order);
      status.textContent = 'Đã tạo đơn ' + order.code + ' · ' + money(order.total);
    } catch (error) {
      status.textContent = error.message;
    } finally {
      show();
    }
  };
  show();
  return form;
}

export function report(container, state) {
  const start = field(container, 'Từ ngày', node('input'));
  const end = field(container, 'Đến ngày', node('input'));
  start.type = end.type = 'date';
  const output = node('ul');
  const during = date => date && (!start.value || date.slice(0, 10) >= start.value)
    && (!end.value || date.slice(0, 10) <= end.value);
  let values;
  const update = () => {
    const orders = state.orders.filter(order => order.status === 'Hoàn thành' && during(order.completedAt));
    const receipts = state.cash.filter(row => row.kind === 'Thu' && during(row.createdAt));
    const payments = state.cash.filter(row => row.kind === 'Chi' && during(row.createdAt));
    const total = (rows, field) => rows.reduce((sum, row) => sum + Number(row[field]), 0);
    values = {
      'Đơn hoàn thành': orders.length, 'Doanh thu': total(orders, 'total'),
      'Thu': total(receipts, 'amount'), 'Chi': total(payments, 'amount'),
      'Công nợ còn lại (toàn kỳ)': total(state.debts, 'amount') - total(state.debts, 'paid'),
    };
    output.replaceChildren(...Object.entries(values).map(([label, value]) =>
      node('li', label + ' · ' + (label === 'Đơn hoàn thành' ? value : money(value)))));
  };
  start.onchange = end.onchange = update;
  container.append(output, button('Tải báo cáo JSON', () => download('terre-mont-v3-bao-cao.json', JSON.stringify(values, null, 2))));
  update();
}
