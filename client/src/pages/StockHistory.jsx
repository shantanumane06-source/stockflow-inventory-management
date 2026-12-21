import { useState } from 'react';
import { MovementTable, Pager, Status } from '../components/ui.jsx';
import useFetch from '../hooks/useFetch.js';
import { getMovements } from '../services/stockService.js';

export default function StockHistory() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch(() => getMovements({ page }), [page]);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Stock history</h1>
      <div className="card">
        <Status loading={loading} error={error} empty={!data?.items.length} emptyText="No stock movements yet." />
        {!loading && data?.items.length > 0 && <MovementTable items={data.items} />}
        <Pager page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
      </div>
    </>
  );
}
