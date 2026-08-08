const Router = require('../models/Router');
const Metric = require('../models/Metric');
const Complaint = require('../models/Complaint');

const calculateHealthScore = (metrics = []) => {
  if (!metrics.length) {
    return 0;
  }

  const avgLatency = metrics.reduce((sum, item) => sum + item.latency_ms, 0) / metrics.length;
  const avgPacketLoss = metrics.reduce((sum, item) => sum + item.packet_loss_pct, 0) / metrics.length;
  const avgDisconnects = metrics.reduce((sum, item) => sum + item.disconnects, 0) / metrics.length;
  const avgSignal = metrics.reduce((sum, item) => sum + item.signal_dbm, 0) / metrics.length;

  const latencyWeight = Math.max(0, 100 - avgLatency * 1.4);
  const lossWeight = Math.max(0, 100 - avgPacketLoss * 12);
  const disconnectWeight = Math.max(0, 100 - avgDisconnects * 9);
  const signalWeight = Math.max(0, Math.min(100, 100 - Math.abs(avgSignal) * 2));

  return Math.round((latencyWeight * 0.25) + (lossWeight * 0.30) + (disconnectWeight * 0.25) + (signalWeight * 0.20));
};

const getRankings = async (req, res) => {
  try {
    const routers = await Router.find({});

    const ranked = [];

    for (const router of routers) {
      const metrics = await Metric.find({ router_id: router.router_id }).lean();
      const healthScore = calculateHealthScore(metrics);

      ranked.push({
        router_id: router.router_id,
        building: router.building,
        room: router.room,
        model: router.model,
        healthScore,
        sampleMetrics: metrics.slice(-5)
      });
    }

    const worstTen = ranked
      .sort((a, b) => a.healthScore - b.healthScore)
      .slice(0, 10);

    res.json({ data: worstTen });
  } catch (error) {
    res.status(500).json({ message: 'Unable to generate rankings', error: error.message });
  }
};

const getRouterDetails = async (req, res) => {
  try {
    const router = await Router.findOne({ router_id: req.params.id }).lean();

    if (!router) {
      return res.status(404).json({ message: 'Router not found' });
    }

    const metrics = await Metric.find({ router_id: req.params.id }).sort({ hour: 1 }).lean();
    const complaints = await Complaint.find({ router_id: req.params.id }).sort({ date: -1 }).lean();

    const healthScore = calculateHealthScore(metrics);

    return res.json({
      router,
      healthScore,
      metrics,
      complaints
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch router details', error: error.message });
  }
};

const analyzeRouter = async (req, res) => {
  try {
    const router = await Router.findOne({ router_id: req.params.id }).lean();

    if (!router) {
      return res.status(404).json({ message: 'Router not found' });
    }

    const metrics = await Metric.find({ router_id: req.params.id }).sort({ hour: 1 }).lean();
    const complaints = await Complaint.find({ router_id: req.params.id }).sort({ date: -1 }).lean();

    const latest = metrics[metrics.length - 1] || null;
    const avgLatency = metrics.length
      ? metrics.reduce((sum, item) => sum + item.latency_ms, 0) / metrics.length
      : 0;

    const healthScore = calculateHealthScore(metrics);

    const cause = latest && latest.latency_ms > 35
      ? 'High latency and packet loss are driving poor health'
      : 'Connection quality is below expected threshold';

    const evidence = [
      `${metrics.length} telemetry samples captured`,
      `latest latency: ${latest ? latest.latency_ms : 'n/a'} ms`,
      `latest packet loss: ${latest ? latest.packet_loss_pct : 'n/a'}%`,
      `${complaints.length} complaint(s) present`
    ];

    const fix = 'Audit AP coverage and inspect firmware logs for the affected room.';

    return res.json({
      router_id: router.router_id,
      healthScore,
      cause,
      evidence,
      suggestedFix: fix,
      summary: {
        avgLatency,
        complaintCount: complaints.length,
        latestMetric: latest
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to analyze router', error: error.message });
  }
};

module.exports = {
  getRankings,
  getRouterDetails,
  analyzeRouter
};
