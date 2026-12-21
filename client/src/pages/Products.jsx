import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import StockModal from '../components/StockModal.jsx';
import { Modal, Pager, Status, isLow, money } from '../components/ui.jsx';
import useFetch from '../hooks/useFetch.js';
import { deleteProduct, getCategories, getProducts } from '../services/productService.js';

export default function Products() {
  const [query, setQuery] = useState({ search: '', category: '', lowStock: false, page: 1 });
  const [dialog, setDialog] = useState(null); // { kind, product }
  const [message, setMessage] = useState(useLocation().state?.message || '');
  const [busy, setBusy] = useState(false);
  const list = useFetch(() => getProducts(query), [query]);
  const categories = useFetch(getCategories);
  const items = list.data?.items ?? [];
  const filter = (change) => setQuery({ ...query, page: 1, ...change });
  const close = () => setDialog(null);
  const done = (text) => { close(); setMessage(text); list.reload(); categories.reload(); };
  const p = dialog?.product;

  async function remove() {
    setBusy(true);
    try {
      await deleteProduct(p._id);
      done('Product deleted');
      if (items.length === 1 && query.page > 1) filter({ page: query.page - 1 });
    } catch (err) {
      close();
      setMessage(err.message);
    }
    setBusy(false);
  }

  return (
    <>
      <div className="mb-4 flex justify-between"><h1 className="text-2xl font-bold">Products</h1><Link className="btn" to="/products/new">Add product</Link></div>
      {message && <p role="status" className="mb-3 rounded-md bg-teal-50 p-2 text-sm text-teal-900">{message}</p>}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <input className="input max-w-xs" placeholder="Search name or SKU" value={query.search} onChange={(e) => filter({ search: e.target.value })} />
        <select className="input max-w-48" value={query.category} onChange={(e) => filter({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label className="text-sm"><input type="checkbox" checked={query.lowStock} onChange={(e) => filter({ lowStock: e.target.checked })} /> Low stock only</label>
      </div>
      <div className="card overflow-x-auto">
        <Status loading={list.loading} error={list.error} empty={!items.length} emptyText="No products found. Add one or change the filters." />
        {!list.loading && items.length > 0 && (
          <table className="w-full">
            <thead><tr>{['Name', 'SKU', 'Category', 'Price', 'Stock', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className={isLow(item) ? 'bg-amber-50' : ''}>
                  <td>{item.name}</td><td>{item.sku}</td><td>{item.category}</td><td>{money(item.sellingPrice)}</td>
                  <td>{item.quantity} {item.unit}{isLow(item) && <span className="ml-2 font-medium text-amber-700">Low</span>}</td>
                  <td className="space-x-2">
                    <button className="btn-light" onClick={() => setDialog({ kind: 'view', product: item })}>View</button>
                    <button className="btn-light" onClick={() => setDialog({ kind: 'stock', product: item })}>Stock</button>
                    <Link className="btn-light" to={`/products/${item._id}/edit`}>Edit</Link>
                    <button className="btn-light text-red-700" onClick={() => setDialog({ kind: 'delete', product: item })}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pager page={query.page} totalPages={list.data?.totalPages ?? 0} onChange={(page) => filter({ page })} />
      </div>

      {dialog?.kind === 'stock' && <StockModal product={p} onClose={close} onDone={done} />}
      {dialog?.kind === 'view' && (
        <Modal title={p.name} onClose={close}>
          <dl className="grid grid-cols-2 gap-1 text-sm">
            {Object.entries({ SKU: p.sku, Category: p.category, Description: p.description, 'Purchase price': money(p.purchasePrice),
              'Selling price': money(p.sellingPrice), Stock: `${p.quantity} ${p.unit}`, 'Minimum level': p.minStockLevel,
              Created: new Date(p.createdAt).toLocaleString('en-IN'), Updated: new Date(p.updatedAt).toLocaleString('en-IN'),
            }).map(([k, v]) => <div key={k} className="contents"><dt className="text-slate-500">{k}</dt><dd>{v || 'Not set'}</dd></div>)}
          </dl>
        </Modal>
      )}
      {dialog?.kind === 'delete' && (
        <Modal title="Delete product?" onClose={close}>
          <p className="mb-3 text-sm">{p.name} will be removed. Its stock history is kept.</p>
          <button className="btn bg-red-700" disabled={busy} onClick={remove}>Delete product</button>
        </Modal>
      )}
    </>
  );
}
