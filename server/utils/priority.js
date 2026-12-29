function calculateJobPriority(job, now = new Date()) {
  const urgency = Number(job.urgency || 1);
  const impact = Number(job.impact || 1);
  const created = new Date(job.created_at);
  const waitingDays = Number.isNaN(created.getTime())
    ? 0
    : Math.max(0, Math.floor((now.getTime() - created.getTime()) / 86400000));
  const waitingScore = Math.min(waitingDays, 5);
  return urgency * 4 + impact * 3 + waitingScore;
}

function sortJobsForTechnician(a, b) {
  if (b.priority_score !== a.priority_score) return b.priority_score - a.priority_score;
  const aTime = a.appointment_time ? new Date(a.appointment_time).getTime() : Number.MAX_SAFE_INTEGER;
  const bTime = b.appointment_time ? new Date(b.appointment_time).getTime() : Number.MAX_SAFE_INTEGER;
  if (aTime !== bTime) return aTime - bTime;
  return a.id - b.id;
}

module.exports = { calculateJobPriority, sortJobsForTechnician };
