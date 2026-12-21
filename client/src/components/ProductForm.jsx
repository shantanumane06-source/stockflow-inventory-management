import { useState } from 'react';

// [name, label, type]
const FIELDS = [
  ['name', 'Product name', 'text'], ['sku', 'SKU', 'text'], ['category', 'Category', 'text'],
  ['unit', 'Unit', 'text'], ['purchasePrice', 'Purchase price', 'number'], ['sellingPrice', 'Selling price', 'number'],
  ['quantity', 'Opening quantity', 'number'], ['minStockLevel', 'Minimum stock level', 'number'],
  ['description', 'Description', 'text'],
];

export default function ProductForm({ initial, isEdit, onSubmit }) {
  const fields = FIELDS.filter(([name]) => !(isEdit && name === 'quantity'));
  const [form, setForm] = useState(() =>
    Object.fromEntries(FIELDS.map(([name]) => [name, initial?.[name] ?? (name === 'unit' ? 'pcs' : '')])));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const data = Object.fromEntries(fields.map(([name, , type]) =>
      [name, type === 'number' ? Number(form[name]) : form[name]]));
    try {
      await onSubmit(data);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid max-w-2xl gap-3 sm:grid-cols-2">
      {fields.map(([name, label, type]) => (
        <label key={name} className="text-sm">
          {label}
          <input className="input mt-1" type={type} value={form[name]}
            required={name === 'name' || name === 'sku'}
            min={type === 'number' ? 0 : undefined}
            step={name.endsWith('Price') ? '0.01' : type === 'number' ? '1' : undefined}
            onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
        </label>
      ))}
      {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2"><button className="btn" disabled={saving}>{isEdit ? 'Save changes' : 'Add product'}</button></div>
    </form>
  );
}
