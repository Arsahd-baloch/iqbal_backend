const db = require('../../config/db');

const getSnapshotMetrics = async () => {
  const res = await db.query(`
    SELECT metric_name, SUM(value) as total
    FROM analytics_snapshots
    GROUP BY metric_name
  `);

  const metrics = {};

  res.rows.forEach(r => {
    metrics[r.metric_name] = parseFloat(r.total);
  });

  return metrics;
};

module.exports = {
  getSnapshotMetrics
};