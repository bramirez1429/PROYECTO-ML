'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { productCategories, productsText } from '../config/products';
import { clientJson } from '../../lib/http/client-fetch';

type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
};
type Response = { items: Product[]; total: number; page: number; totalPages: number };
const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

export default function Catalog() {
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);
  const marker = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setSearch(term), 300);
    return () => clearTimeout(timer);
  }, [term]);
  const load = useCallback(
    async (next: number, reset = false) => {
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ page: String(next), limit: '10' });
        if (search) params.set('search', search);
        if (category) params.set('category', category);
        const data = await clientJson<Response>(`/api/products?${params}`, {
          signal: controller.signal,
        });
        setProducts((current) =>
          reset
            ? data.items
            : [
                ...current,
                ...data.items.filter(
                  (item: Product) => !current.some((product) => product.id === item.id),
                ),
              ],
        );
        setTotal(data.total);
        setPage(data.page);
      } catch (reason) {
        if ((reason as Error).name !== 'AbortError') setError((reason as Error).message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [search, category],
  );
  useEffect(() => {
    queueMicrotask(() => void load(1, true));
  }, [load]);
  const more = page * 10 < total && !loading;
  useEffect(() => {
    const node = marker.current;
    if (!node || !more) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void load(page + 1);
      },
      { rootMargin: '180px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [load, more, page]);
  function clear() {
    setTerm('');
    setSearch('');
    setCategory('');
  }
  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form);
    const data = { ...values, price: Number(values.price), stock: Number(values.stock) };
    try {
      await clientJson('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      event.currentTarget.reset();
      void load(1, true);
    } catch (reason) {
      setError((reason as Error).message);
    }
  }
  return (
    <section className="catalog content-card">
      <div className="catalog-heading">
        <div>
          <p className="muted">
            {total} {total === 1 ? productsText.oneFound : productsText.manyFound}
          </p>
        </div>
      </div>
      <div className="filters">
        <input
          aria-label={productsText.searchLabel}
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder={productsText.searchPlaceholder}
        />
        <select
          aria-label={productsText.category}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {productCategories.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button className="secondary" onClick={clear}>
          Limpiar filtros
        </button>
      </div>
      <details className="add-product">
        <summary>{productsText.add}</summary>
        <form onSubmit={addProduct}>
          <input required name="sku" placeholder="SKU" />
          <input required name="name" placeholder={productsText.name} />
          <select required name="category">
            {productCategories.slice(1).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input required name="price" min="0" type="number" placeholder={productsText.price} />
          <input required name="stock" min="0" type="number" placeholder={productsText.stock} />
          <input required name="description" placeholder={productsText.descriptionPlaceholder} />
          <button>{productsText.save}</button>
        </form>
      </details>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="product-table">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>{productsText.name}</th>
              <th>{productsText.category}</th>
              <th>{productsText.price}</th>
              <th>{productsText.stock}</th>
              <th>{productsText.description}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.sku}</td>
                <td>{product.name}</td>
                <td>
                  {productCategories.find(([value]) => value === product.category)?.[1] ??
                    product.category}
                </td>
                <td>{money.format(product.price)}</td>
                <td>
                  <span
                    className={`stock ${product.stock === 0 ? 'none' : product.stock <= 3 ? 'low' : ''}`}
                  >
                    {product.stock === 0
                      ? productsText.unavailable
                      : product.stock <= 3
                        ? `${product.stock} · ${productsText.low}`
                        : `${product.stock} ${productsText.available}`}
                  </span>
                </td>
                <td>{product.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && products.length === 0 && <p className="empty">{productsText.empty}</p>}
      {loading && products.length === 0 && (
        <div className="list-skeleton" aria-label={productsText.loading} aria-busy="true">
          <span />
          <span />
          <span />
        </div>
      )}
      <div ref={marker} />
      {more && <button onClick={() => void load(page + 1)}>{productsText.more}</button>}
    </section>
  );
}
