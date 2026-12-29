export default function ManagerJobsPanel({ jobs = [], onOpenJob }) {
  return (
    <section className="panel manager-jobs-panel">
      <div className="panel-header">
        <div><h3>Техникчид хуваарилагдсан ажилууд</h3><p>{jobs.length} ажил</p></div>
      </div>
      {jobs.length === 0 ? <p className="muted">Хуваарилагдсан ажил алга.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ажлын ID</th><th>Техникч</th><th>Хүсэлт</th><th>Төхөөрөмж</th><th>Чухал</th><th>Төлөв</th><th /></tr></thead>
            <tbody>{jobs.slice(0,12).map(job => <tr key={job.id}><td><strong>JOB-{job.id}</strong></td><td>{job.technician_name || 'Хуваарилаагүй'}</td><td>{job.request_number}</td><td>{job.device_type}</td><td>{job.priority}</td><td>{job.status}</td><td><button className="secondary-button small" onClick={() => onOpenJob?.(job)}>Нээх</button></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
