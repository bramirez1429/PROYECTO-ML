import type { QuestionFilters as Filters } from '../types';
export default function QuestionFilters({
  filters,
  onChange,
  onClear,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onClear: () => void;
}) {
  const set = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: value });
  return (
    <div className="question-filters">
      <input
        aria-label="Buscar por comprador o pedido"
        value={filters.search}
        onChange={(event) => set('search', event.target.value)}
        placeholder="Buscar comprador o número de pedido"
      />
      <select
        aria-label="Estado"
        value={filters.status}
        onChange={(event) => set('status', event.target.value)}
      >
        <option value="">Todos los estados</option>
        <option value="OPEN">Pendiente</option>
        <option value="IN_PROGRESS">En atención</option>
        <option value="RESOLVED">Resuelta</option>
      </select>
      <select
        aria-label="Prioridad"
        value={filters.priority}
        onChange={(event) => set('priority', event.target.value)}
      >
        <option value="">Todas las prioridades</option>
        <option value="CRITICAL">Crítica</option>
        <option value="HIGH">Alta</option>
        <option value="MEDIUM">Media</option>
        <option value="LOW">Baja</option>
      </select>
      <input
        aria-label="Desde"
        type="date"
        value={filters.from}
        onChange={(event) => set('from', event.target.value)}
      />
      <input
        aria-label="Hasta"
        type="date"
        value={filters.to}
        onChange={(event) => set('to', event.target.value)}
      />
      <button className="secondary" onClick={onClear}>
        Limpiar filtros
      </button>
    </div>
  );
}
