import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 10 } });
      setProducts(res.data?.data ?? []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Không thể tải danh sách sản phẩm. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      await fetchProducts();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Xoá sản phẩm thất bại. Vui lòng thử lại.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Sản phẩm</h1>
        <Link to="/products/new" className="btn-primary">
          Thêm sản phẩm
        </Link>
      </div>

      {loading && (
        <div className="state-box">
          <p>Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn-secondary" onClick={fetchProducts}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box">
          <p>Chưa có sản phẩm nào.</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onDelete={(product) => {
            setDeleteError('');
            setDeleteTarget(product);
          }}
        />
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="modal-title">Xác nhận xoá sản phẩm</h2>
            <p className="modal-body">
              Bạn có chắc muốn xoá sản phẩm <strong>{deleteTarget.name}</strong> ({deleteTarget.sku})?
            </p>
            {deleteError && <p className="form-error">{deleteError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn-danger"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? 'Đang xoá...' : 'Xác nhận xoá'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
