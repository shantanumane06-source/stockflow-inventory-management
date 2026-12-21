import { useState } from 'react';
import { changeStock } from '../services/stockService.js';
import { Modal } from './ui.jsx';

export default function StockModal({ product, onClose, onDone }) {
  const [form, setForm] = useState({ type: 'IN', quantity: '', reason: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    // Client-side warning if stock-out exceeds available quantity
    if (form.type === 'OUT' && form.quantity > (product.quantity || 0)) {
      setError(`Cannot stock out ${form.quantity}, only ${product.quantity || 0} available`);
      setSaving(false);
      return;
    }
    try {
      await changeStock(product._id, { ...form, quantity: Number(form.quantity) });
      onDone('Stock updated');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={`Update stock: ${product.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm">Available: {product.quantity} {product.unit}</p>
        <select name="type" value={form.type} onChange={set} className="input">
          <option value="IN">Stock in</option><option value="OUT">Stock out</option>
        </select>
        <input name="quantity" type="number" min="1" step="1" required placeholder="Quantity" value={form.quantity} onChange={set} className="input" />
        <input name="reason" required placeholder="Reason" value={form.reason} onChange={set} className="input" />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn" disabled={saving}>Save stock change</button>
      </form>
    </Modal>
  );
}
