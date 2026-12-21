import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';
import StockHistory from './pages/StockHistory.jsx';

const links = [['/', 'Dashboard'], ['/products', 'Products'], ['/products/new', 'Add product'], ['/history', 'Stock history']];

export default function App() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-slate-900 p-4 text-white md:w-52">
        <p className="mb-4 text-xl font-bold">StockFlow</p>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) =>
              `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-teal-700' : 'text-slate-300'}`}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white px-6 py-3 text-sm text-slate-500">Inventory management</header>
        <main className="p-4 md:p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />
            <Route path="/history" element={<StockHistory />} />
            <Route path="*" element={<p>Page not found.</p>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
