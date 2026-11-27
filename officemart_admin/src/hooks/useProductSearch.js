import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch({
  q = '',
  category = '',
  status = '',
  page = 1,
  limit = 10,
} = {}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  const normalizedQ = typeof q === 'string' ? q.trim() : '';
  const safePage = Number.isInteger(Number(page)) && Number(page) >= 1 ? Number(page) : 1;
  const safeLimit =
    Number.isInteger(Number(limit)) && Number(limit) >= 1 ? Math.min(Number(limit), 50) : 10;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = {
          page: safePage,
          limit: safeLimit,
        };
        if (normalizedQ) params.q = normalizedQ;
        if (category) params.category = category;
        if (status) params.status = status;

        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });

        if (cancelled) return;
        setData(res.data?.data ?? []);
        setTotal(res.data?.total ?? 0);
      } catch (err) {
        if (
          cancelled ||
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED'
        ) {
          return;
        }
        setError(
          err.response?.data?.message ||
            err.message ||
            'Không thể tải danh sách sản phẩm. Vui lòng thử lại.'
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [normalizedQ, category, status, safePage, safeLimit, reloadTick]);

  return { data, total, loading, error, refetch };
}
