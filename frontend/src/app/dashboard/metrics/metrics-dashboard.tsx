'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { clientJson } from '../../../lib/http/client-fetch';
type Overview = {
  period: { from: string; to: string };
  revenue: number;
  revenueChange: number | null;
  orders: number;
  ordersChange: number | null;
  averageTicket: number;
  averageTicketChange: number | null;
  statusCounts: Record<string, number>;
};
type Question = {
  pending: number;
  inProgress: number;
  unresolved: number;
  criticalUnresolved: number;
  highUnresolved: number;
  firstResponseHours: number | null;
};
type Trend = { date: string; revenue: number; orders: number };
type Product = { productId: string; name: string; sku: string; units: number; revenue: number };
const money = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});
const statuses: Record<string, string> = {
  PENDING: 'Pendiente',
  PROCESSING: 'En preparación',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};
async function get<T>(name: string): Promise<T> {
  return clientJson<T>(`/api/metrics/${name}`);
}
function Card({
  label,
  value,
  change,
  href,
}: {
  label: string;
  value: string;
  change?: number | null;
  href?: string;
}) {
  const trend =
    change === null
      ? 'Sin base de comparación'
      : change === undefined
        ? ''
        : `${change > 0 ? '+' : ''}${change.toFixed(1)}% vs. período anterior`;
  const tone =
    change === undefined || change === null || change === 0
      ? 'neutral'
      : change > 0
        ? 'positive'
        : 'negative';
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      {trend && <small className={tone}>{trend}</small>}
      {href && <Link href={href}>Ver detalle</Link>}
    </article>
  );
}
export default function MetricsDashboard({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<{
    overview: Overview;
    questions: Question;
    trends: Trend[];
    products: Product[];
  }>();
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'revenue' | 'orders'>('revenue');
  const load = async () => {
    setError('');
    try {
      const [overview, questions, trends, products] = await Promise.all(
        ['overview', 'questions', 'trends', 'top-products'].map(get),
      );
      setData({
        overview: overview as Overview,
        questions: questions as Question,
        trends: trends as Trend[],
        products: products as Product[],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las métricas.');
    }
  };
  useEffect(() => {
    queueMicrotask(() => void load());
  }, []);
  if (error)
    return (
      <section className="content-card">
        <p className="error">{error}</p>
        <button onClick={() => void load()}>Reintentar</button>
      </section>
    );
  if (!data)
    return (
      <section className="metrics-grid">
        {Array.from({ length: compact ? 3 : 5 }, (_, i) => (
          <div className="metric-card skeleton" key={i} />
        ))}
      </section>
    );
  const max = Math.max(...data.trends.map((p) => (mode === 'revenue' ? p.revenue : p.orders)), 1);
  const total = data.trends.reduce(
    (sum, point) => sum + (mode === 'revenue' ? point.revenue : point.orders),
    0,
  );
  return (
    <div className="metrics-dashboard">
      <div className="metrics-grid">
        <Card
          label="Facturación semanal"
          value={money.format(data.overview.revenue)}
          change={data.overview.revenueChange}
        />
        <Card
          label="Pedidos de la semana"
          value={String(data.overview.orders)}
          change={data.overview.ordersChange}
        />
        <Card
          label="Ticket promedio"
          value={money.format(data.overview.averageTicket)}
          change={data.overview.averageTicketChange}
        />
        {!compact && (
          <>
            <Card
              label="Preguntas sin resolver"
              value={String(data.questions.unresolved)}
              href="/dashboard/questions"
            />
            <Card
              label="Tiempo medio de respuesta"
              value={
                data.questions.firstResponseHours === null
                  ? 'Sin respuestas'
                  : `${data.questions.firstResponseHours.toFixed(1)} h`
              }
            />
          </>
        )}
      </div>
      <section className="content-card metric-section">
        <div className="metric-heading">
          <div>
            <p className="section-eyebrow">Últimos 30 días</p>
            <h2>Evolución de ventas</h2>
          </div>
          <div>
            <button
              className={mode === 'revenue' ? '' : 'secondary'}
              onClick={() => setMode('revenue')}
            >
              Facturación
            </button>
            <button
              className={mode === 'orders' ? '' : 'secondary'}
              onClick={() => setMode('orders')}
            >
              Pedidos
            </button>
          </div>
        </div>
        <div className="trend-chart" aria-label="Evolución diaria">
          {data.trends.map((point) => (
            <div
              title={`${point.date}: ${mode === 'revenue' ? money.format(point.revenue) : point.orders}`}
              className="trend-bar"
              key={point.date}
              style={{
                height: `${Math.max(3, ((mode === 'revenue' ? point.revenue : point.orders) / max) * 100)}%`,
              }}
            />
          ))}
        </div>
        <p className="muted">
          Total: {mode === 'revenue' ? money.format(total) : `${total} pedidos`}
        </p>
      </section>
      {!compact && (
        <div className="metrics-columns">
          <section className="content-card metric-section">
            <h2>Productos más vendidos</h2>
            {data.products.length ? (
              <ol className="top-products">
                {data.products.map((product) => (
                  <li key={product.productId}>
                    <span>
                      <strong>{product.name}</strong>
                      <small>
                        {product.sku} · {product.units} unidades
                      </small>
                    </span>
                    <strong>{money.format(product.revenue)}</strong>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty">No hay ventas en este período.</p>
            )}
          </section>
          <section className="content-card metric-section">
            <h2>Estados de pedidos</h2>
            <div className="status-list">
              {Object.entries(statuses).map(([status, label]) => (
                <div key={status}>
                  <span className={`order-status ${status.toLowerCase()}`}>{label}</span>
                  <strong>{data.overview.statusCounts[status] ?? 0}</strong>
                </div>
              ))}
            </div>
            <h2>Atención al comprador</h2>
            <p className="muted">
              {data.questions.pending} pendientes · {data.questions.inProgress} en atención ·{' '}
              {data.questions.criticalUnresolved} críticas
            </p>
            <Link href="/dashboard/questions">Gestionar preguntas pendientes</Link>
          </section>
        </div>
      )}
    </div>
  );
}
