const { processRouterData, getCopilotDiagnosis } = require('../scripts/Engine');

// In-memory cached dataset state
let cachedRouters = null;

function getDataSet() {
  if (!cachedRouters) {
    cachedRouters = processRouterData();
  }
  return cachedRouters;
}

const getRankings = async (req, res) => {
  try {
    const dataset = getDataSet();
    const { building, firmware, search, limit } = req.query;

    let filtered = [...dataset];

    if (building && building !== 'All') {
      filtered = filtered.filter(r => r.building.toLowerCase() === building.toLowerCase());
    }

    if (firmware && firmware !== 'All') {
      filtered = filtered.filter(r => r.firmware_version.toLowerCase() === firmware.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(r => 
        r.router_id.toLowerCase().includes(q) ||
        r.building.toLowerCase().includes(q) ||
        r.model.toLowerCase().includes(q) ||
        r.room.toString().includes(q)
      );
    }

    // Sort worst performing first
    filtered.sort((a, b) => a.health_score - b.health_score);

    const maxResults = limit ? parseInt(limit, 10) : 10;
    const resultSlice = filtered.slice(0, maxResults);

    const formattedData = resultSlice.map(r => ({
      router_id: r.router_id,
      building: r.building,
      room: r.room,
      model: r.model,
      firmware: r.firmware_version,
      firmware_version: r.firmware_version,
      user_type: r.user_type,
      healthScore: r.health_score,
      health_score: r.health_score,
      failure_pattern: r.failure_pattern,
      summary_metrics: r.summary_metrics,
      complaint_count: r.complaints.length
    }));

    return res.json({
      data: formattedData,
      totalMatches: filtered.length,
      totalFleetSize: dataset.length
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to generate rankings', error: error.message });
  }
};

const getRouterDetails = async (req, res) => {
  try {
    const dataset = getDataSet();
    const routerId = req.params.id;

    const router = dataset.find(r => r.router_id.toLowerCase() === routerId.toLowerCase());

    if (!router) {
      return res.status(404).json({ message: `Router ${routerId} not found` });
    }

    return res.json({
      router_id: router.router_id,
      building: router.building,
      room: router.room,
      model: router.model,
      firmware_version: router.firmware_version,
      user_type: router.user_type,
      issue_date: router.issue_date,
      healthScore: router.health_score,
      health_score: router.health_score,
      failure_pattern: router.failure_pattern,
      summary_metrics: router.summary_metrics,
      metrics: router.hourly_metrics,
      complaints: router.complaints
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch router details', error: error.message });
  }
};

const analyzeRouter = async (req, res) => {
  try {
    const dataset = getDataSet();
    const routerId = req.params.id || req.body.router_id;
    const question = req.query.question || req.body.question || "";

    if (!routerId) {
      return res.status(400).json({ message: 'Router ID is required' });
    }

    const diagnosis = getCopilotDiagnosis(routerId, dataset, question);

    if (diagnosis.error) {
      return res.status(404).json({ message: diagnosis.error });
    }

    return res.json(diagnosis);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to analyze router', error: error.message });
  }
};

const getFleetSummary = async (req, res) => {
  try {
    const dataset = getDataSet();
    const totalRouters = dataset.length;

    const avgHealth = Number((dataset.reduce((sum, r) => sum + r.health_score, 0) / totalRouters).toFixed(1));
    const atRiskCount = dataset.filter(r => r.health_score < 70 && r.health_score >= 50).length;
    const criticalCount = dataset.filter(r => r.health_score < 50).length;
    const healthyCount = dataset.filter(r => r.health_score >= 70).length;

    const buildings = [...new Set(dataset.map(r => r.building))].sort();
    const firmwares = [...new Set(dataset.map(r => r.firmware_version))].sort();

    // Health Score distribution buckets (0-20, 21-40, 41-60, 61-80, 81-100)
    const distribution = [
      { range: '0-20', count: dataset.filter(r => r.health_score <= 20).length },
      { range: '21-40', count: dataset.filter(r => r.health_score > 20 && r.health_score <= 40).length },
      { range: '41-60', count: dataset.filter(r => r.health_score > 40 && r.health_score <= 60).length },
      { range: '61-80', count: dataset.filter(r => r.health_score > 60 && r.health_score <= 80).length },
      { range: '81-100', count: dataset.filter(r => r.health_score > 80).length },
    ];

    // Failure patterns breakdown
    const failurePatternsMap = {};
    dataset.forEach(r => {
      failurePatternsMap[r.failure_pattern] = (failurePatternsMap[r.failure_pattern] || 0) + 1;
    });

    const failureClusters = Object.keys(failurePatternsMap).map(pattern => ({
      pattern,
      count: failurePatternsMap[pattern]
    }));

    return res.json({
      totalRouters,
      avgHealth,
      atRiskCount,
      criticalCount,
      healthyCount,
      buildings,
      firmwares,
      distribution,
      failureClusters
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch fleet summary', error: error.message });
  }
};

module.exports = {
  getRankings,
  getRouterDetails,
  analyzeRouter,
  getFleetSummary
};
