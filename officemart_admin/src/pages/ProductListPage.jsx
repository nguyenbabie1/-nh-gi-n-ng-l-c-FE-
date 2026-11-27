import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { categoryNames } from '../data/sample.js';
import useProductSearch from '../hooks/useProductSearch.js';
import ProductTable from '../components/ProductTable.jsx';
import Pagination from '../components/Pagination.jsx';

const PAGE_LIMIT = 10;
const CATEGORY_OPTIONS = Object.entries(categoryNames).map(([id, name]) => ({
  id,
  name,
}));

function parsePositivePage(raw) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) return 1;
  return num;
}

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const qParam = searchParams.get('q') ?? '';
  const categoryParam = searchParams.get('category') ?? '';
  const statusParam = searchParams.get('status') ?? '';
  const pageParam = parsePositivePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(qParam);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Đồng bộ ô tìm kiếm khi URL thay đổi (ví dụ bấm Back/Forward hoặc Đặt lại)
  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  const updateUrlParams = useCallback(
    (updates, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            if (
              value === '' ||
              value === null ||
              value === undefined ||
              (key === 'page' && Number(value) <= 1)
            ) {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          });
          return next;
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  // Debounce từ khoá tìm kiếm trước khi cập nhật URL
  useEffect(() => {
    const trimmed = searchInput.trim();
    const currentTrimmed = qParam.trim();
    if (trimmed === currentTrimmed) return;

    const timer = setTimeout(() => {
      updateUrlParams({ q: trimmed, page: 1 });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, qParam, updateUrlParams]);

  const {
    data: products,
    total,
    loading,
    error,
    refetch,
  } = useProductSearch({
    q: qParam,
    category: categoryParam,
    status: statusParam,
    page: pageParam,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Nếu page trên URL vượt quá tổng số trang thực tế (ví dụ page=999), tự đưa về trang cuối hợp lệ
  useEffect(() => {
    if (!loading && !error && total > 0 && pageParam > totalPages) {
      updateUrlParams({ page: totalPages }, { replace: true });
    }
  }, [loading, error, total, pageParam, totalPages, updateUrlParams]);

  const hasActiveFilter = Boolean(
    qParam.trim() || categoryParam || statusParam
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      refetch();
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

      <div className="filter-bar">
        <div className="filter-search">
          <input
            type="search"
            aria-label="Tìm kiếm sản phẩm"
            placeholder="Tìm theo tên hoặc SKU..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="filter-selects">
          <select
            aria-label="Lọc theo danh mục"
            value={categoryParam}
            onChange={(e) =>
              updateUrlParams({ category: e.target.value, page: 1 })
            }
          >
            <option value="">Tất cả danh mục</option>
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={statusParam}
            onChange={(e) =>
              updateUrlParams({ status: e.target.value, page: 1 })
            }
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleResetFilters}
            >
              Xoá bộ lọc
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="state-box">
          <p>Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn-secondary" onClick={refetch}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box">
          <p>
            {hasActiveFilter
              ? 'Không tìm thấy sản phẩm phù hợp với bộ lọc.'
              : 'Chưa có sản phẩm nào.'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleResetFilters}
            >
              Xoá bộ lọc
            </button>
          )}
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            onDelete={(product) => {
              setDeleteError('');
              setDeleteTarget(product);
            }}
          />
          <Pagination
            page={pageParam}
            totalPages={totalPages}
            total={total}
            limit={PAGE_LIMIT}
            onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
          />
        </>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="modal-title">Xác nhận xoá sản phẩm</h2>
            <p className="modal-body">
              Bạn có chắc muốn xoá sản phẩm <strong>{deleteTarget.name}</strong> (
              {deleteTarget.sku})?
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
