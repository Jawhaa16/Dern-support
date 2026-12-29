export default function StatusBadge({ status, tone }) {
  const normalized = String(status || '').toLowerCase();
  const resolvedTone = tone || (normalized.includes('completed') || normalized.includes('approved') ? 'success'
    : normalized.includes('repair') || normalized.includes('diagnos') ? 'primary'
    : normalized.includes('cancel') || normalized.includes('reject') ? 'danger'
    : normalized.includes('waiting') || normalized.includes('pending') || normalized.includes('await') ? 'warning'
    : 'neutral');
  return <span className={`status-badge ${resolvedTone}`}><span className="status-dot" />{status}</span>;
}
