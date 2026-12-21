import { useNavigate, useParams } from 'react-router-dom';
import ProductForm from '../components/ProductForm.jsx';
import { Status } from '../components/ui.jsx';
import useFetch from '../hooks/useFetch.js';
import { createProduct, getProduct, updateProduct } from '../services/productService.js';

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(() => (id ? getProduct(id) : Promise.resolve(null)), [id]);

  async function save(values) {
    await (id ? updateProduct(id, values) : createProduct(values));
    navigate('/products', { state: { message: id ? 'Changes saved' : 'Product added' } });
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{id ? 'Edit product' : 'Add product'}</h1>
      {loading || error
        ? <Status loading={loading} error={error} />
        : <ProductForm key={id || 'new'} initial={data} isEdit={Boolean(id)} onSubmit={save} />}
    </>
  );
}
