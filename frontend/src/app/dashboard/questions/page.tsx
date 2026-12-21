'use client';
import { useCallback, useEffect, useState } from 'react';
import QuestionCard from './components/QuestionCard';
import QuestionDrawer from './components/QuestionDrawer';
import QuestionFilters from './components/QuestionFilters';
import QuestionStats from './components/QuestionStats';
import { questionsApi } from './services/questions';
import type { QuestionFilters as Filters, QuestionItem, QuestionsResponse } from './types';
import OrderPanel, { type Order } from '../orders/components/order-panel';
import { getOrder } from '../orders/services/orders';
const empty: Filters = { search: '', status: '', priority: '', from: '', to: '' };
export default function QuestionsPage() {
  const [filters, setFilters] = useState(empty);
  const [debounced, setDebounced] = useState(empty);
  const [result, setResult] = useState<QuestionsResponse | null>(null);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<QuestionItem | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [highlightedItemId, setHighlightedItemId] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statsError, setStatsError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(filters), 300);
    return () => clearTimeout(timer);
  }, [filters]);
  const load = useCallback(
    async (page = 1, append = false) => {
      setLoading(true);
      setError('');
      setStatsError('');
      try {
        const next = await questionsApi.list(debounced, page);
        setResult((previous) =>
          append && previous
            ? {
                ...next,
                data: [
                  ...previous.data,
                  ...next.data.filter(
                    (question) => !previous.data.some((current) => current.id === question.id),
                  ),
                ],
              }
            : next,
        );
        try {
          setTotals(await questionsApi.stats(debounced));
        } catch (reason) {
          const message =
            reason instanceof Error ? reason.message : 'No se pudieron cargar las estadísticas.';
          setTotals({});
          setStatsError(`Las estadísticas no están disponibles: ${message}`);
        }
      } catch (reason) {
        const message =
          reason instanceof Error ? reason.message : 'No se pudieron cargar las preguntas.';
        setError(message);
        setResult(null);
      } finally {
        setLoading(false);
      }
    },
    [debounced],
  );
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
  async function open(question: QuestionItem) {
    try {
      setSelected(await questionsApi.detail(question.id));
    } catch (reason) {
      setError((reason as Error).message);
    }
  }
  async function openOrder(question: QuestionItem) {
    try {
      setError('');
      setHighlightedItemId(question.orderItem?.id);
      setSelectedOrder(await getOrder(question.order.id));
    } catch (reason) {
      setError((reason as Error).message);
    }
  }
  async function reply(body: string) {
    if (!selected) return;
    const updated = await questionsApi.reply(selected.id, body);
    setSelected(await questionsApi.detail(updated.id));
    setNotice('La respuesta fue enviada y la consulta quedó resuelta.');
    await load();
  }
  return (
    <section className="questions-page">
      <div className="content-card">
        <QuestionStats
          totals={totals}
          active={filters.status}
          onSelect={(status) => setFilters({ ...filters, status })}
        />
        <QuestionFilters
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(empty)}
        />
        {notice && (
          <p className="success" role="status">
            {notice}
          </p>
        )}
        {statsError && (
          <p className="error" role="alert">
            {statsError}
          </p>
        )}
        {error ? (
          <p className="error" role="alert">
            No se pudieron cargar las preguntas: {error}
          </p>
        ) : loading && !result ? (
          <div className="list-skeleton" aria-label="Cargando preguntas" aria-busy="true">
            <span />
            <span />
            <span />
          </div>
        ) : result?.data.length ? (
          <div className="question-list">
            {result.data.map((question) => (
              <QuestionCard
                key={question.id}
                question={question}
                onOpen={(item) => void open(item)}
                onViewOrder={(item) => void openOrder(item)}
              />
            ))}
          </div>
        ) : (
          <p className="empty">No encontramos preguntas con estos filtros.</p>
        )}
        {result?.hasNextPage && (
          <button
            className="secondary load-more"
            disabled={loading}
            onClick={() => void load(result.page + 1, true)}
          >
            {loading ? 'Cargando…' : 'Cargar más preguntas'}
          </button>
        )}
      </div>
      {selected && (
        <QuestionDrawer question={selected} onClose={() => setSelected(null)} onReply={reply} />
      )}
      {selectedOrder && (
        <OrderPanel
          order={selectedOrder}
          highlightedItemId={highlightedItemId}
          onClose={() => {
            setSelectedOrder(null);
            setHighlightedItemId(undefined);
          }}
        />
      )}
    </section>
  );
}
