import { MovementTable, Status, money } from '../components/ui.jsx';
import useFetch from '../hooks/useFetch.js';
import { getStats } from '../services/stockService.js';

export default function Dashboard() {
  const { data, loading, error } = useFetch(getStats);
  if (!data) return <Status loading={loading} error={error} />;
  const cards = [['Total products', data.totalProducts], ['Units in stock', data.totalQuantity],
    ['Inventory value', money(data.inventoryValue)], ['Low-stock products', data.lowStockCount]];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => <div key={label} className="card"><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{value}</p></div>)}
      </div>
      <section className="card">
        <h2 className="mb-2 font-semibold">Needs restocking</h2>
        <Status empty={!data.lowStockProducts.length} emptyText="All products are above their minimum level." />
        {data.lowStockProducts.map((p) => <p key={p._id} className="text-sm text-amber-700">{p.name}: {p.quantity} {p.unit} left (minimum {p.minStockLevel})</p>)}
      </section>
      <section className="card">
        <h2 className="mb-2 font-semibold">Recent stock movements</h2>
        {data.recentMovements.length ? <MovementTable items={data.recentMovements} /> : <Status empty emptyText="No stock movements yet." />}
      </section>
    </div>
  );
}
