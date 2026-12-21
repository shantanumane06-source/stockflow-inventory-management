export const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
export const isLow = (p) => p.quantity <= p.minStockLevel;

export function Status({ loading, error, empty, emptyText }) {
  if (error) return <p role="alert" className="py-4 text-red-700">{error}</p>;
  if (loading) return <p className="py-4 text-slate-500">Loading…</p>;
  if (empty) return <p className="py-4 text-slate-500">{emptyText}</p>;
  return null;
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
      <div role="dialog" aria-label={title} className="card max-h-full w-full max-w-md overflow-auto">
        <div className="mb-3 flex justify-between gap-3">
          <h2 className="font-semibold">{title}</h2>
          <button className="btn-light" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-3 flex items-center gap-3 text-sm">
      <button className="btn-light" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      Page {page} of {totalPages}
      <button className="btn-light" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export function MovementTable({ items }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead><tr>{['Date', 'Product', 'Type', 'Quantity', 'Stock', 'Reason'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {items.map((m) => (
            <tr key={m._id}>
              <td>{new Date(m.createdAt).toLocaleString('en-IN')}</td>
              <td>{m.productName} ({m.sku})</td>
              <td className={m.type === 'IN' ? 'text-teal-700' : 'text-red-700'}>{m.type}</td>
              <td>{m.quantity}</td>
              <td>{m.previousStock} to {m.newStock}</td>
              <td>{m.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
