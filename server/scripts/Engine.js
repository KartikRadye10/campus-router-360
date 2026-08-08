const fs = require('fs');
const path = require('path');
const parse = require('csv-parse/sync').parse;

// Paths to CSV files with fallbacks
const routersPath = path.join(__dirname, '../data/routers.csv');
const metricsPath = path.join(__dirname, '../data/metrics.csv');
const complaintsPathPrimary = path.join(__dirname, '../data/complaints.csv');
const complaintsPathFallback = path.join(__dirname, '../data/COMPLA_1.CSV');

function getComplaintsPath() {
  if (fs.existsSync(complaintsPathPrimary)) {
    return complaintsPathPrimary;
  }
  return complaintsPathFallback;
}

/**
 * Reads CSVs, aggregates 24h metrics, computes Health Scores (0-100),
 * clusters failure patterns, and links user complaints.
 */
function processRouterData() {
  const routers = parse(fs.readFileSync(routersPath, 'utf8'), { columns: true, skip_empty_lines: true });
  const metrics = parse(fs.readFileSync(metricsPath, 'utf8'), { columns: true, skip_empty_lines: true });
  const complaints = parse(fs.readFileSync(getComplaintsPath(), 'utf8'), { columns: true, skip_empty_lines: true });

  const metricsByRouter = {};

  metrics.forEach(m => {
    const id = m.router_id;
    if (!metricsByRouter[id]) {
      metricsByRouter[id] = {
        speed: [],
        latency: [],
        packetLoss: [],
        disconnects: 0,
        signal: [],
        devices: [],
        raw: []
      };
    }
    metricsByRouter[id].speed.push(parseFloat(m.avg_speed_mbps) || 0);
    metricsByRouter[id].latency.push(parseFloat(m.latency_ms) || 0);
    metricsByRouter[id].packetLoss.push(parseFloat(m.packet_loss_pct) || 0);
    metricsByRouter[id].disconnects += parseInt(m.disconnects, 10) || 0;
    metricsByRouter[id].signal.push(parseFloat(m.signal_dbm) || -90);
    metricsByRouter[id].devices.push(parseInt(m.connected_devices, 10) || 0);

    // Format time for frontend chart
    let timeLabel = m.hour || '00:00';
    if (timeLabel.includes('T')) {
      timeLabel = timeLabel.split('T')[1];
    }

    metricsByRouter[id].raw.push({
      hour: m.hour,
      time: timeLabel,
      speed: parseFloat(m.avg_speed_mbps) || 0,
      latency: parseFloat(m.latency_ms) || 0,
      packetLoss: parseFloat(m.packet_loss_pct) || 0,
      disconnects: parseInt(m.disconnects, 10) || 0,
      signal: parseFloat(m.signal_dbm) || -90,
      devices: parseInt(m.connected_devices, 10) || 0
    });
  });

  const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const processedList = routers.map(r => {
    const id = r.router_id;
    const m = metricsByRouter[id] || { speed: [0], latency: [0], packetLoss: [0], disconnects: 0, signal: [-90], devices: [0], raw: [] };

    const avgSpeed = avg(m.speed);
    const avgLatency = avg(m.latency);
    const avgPacketLoss = avg(m.packetLoss);
    const totalDisconnects = m.disconnects;
    const avgSignal = avg(m.signal);
    const avgDevices = avg(m.devices);

    // Health Score Weighting Formula (0 to 100)
    const speedScore = Math.min(100, (avgSpeed / 100) * 100);
    const latencyScore = Math.max(0, 100 - (avgLatency / 200) * 100);
    const lossScore = Math.max(0, 100 - (avgPacketLoss / 5) * 100);
    const discScore = Math.max(0, 100 - (totalDisconnects / 100) * 100);
    const signalScore = Math.max(0, Math.min(100, ((avgSignal - (-90)) / (-30 - (-90))) * 100));

    const healthScore = Number(
      ((speedScore * 0.25) + (latencyScore * 0.20) + (lossScore * 0.20) + (discScore * 0.20) + (signalScore * 0.15)).toFixed(1)
    );

    const routerComplaints = complaints.filter(c => c.router_id === id);

    // Failure Pattern Clustering
    let failurePattern = "Normal Operation";
    if (avgSignal < -70) {
      failurePattern = "RF Attenuation / Dead Zone";
    } else if (r.firmware_version === 'v1.9' || r.model === 'NX-500') {
      failurePattern = "Firmware Instability";
    } else if (avgDevices > 20) {
      failurePattern = "High Device Congestion";
    } else if (healthScore >= 70 && routerComplaints.length > 0) {
      failurePattern = "Client Configuration Issue";
    } else if (healthScore < 50) {
      failurePattern = "Hardware Degradation";
    }

    return {
      router_id: id,
      model: r.model,
      firmware_version: r.firmware_version,
      building: r.building,
      room: r.room,
      user_type: r.user_type,
      issue_date: r.issue_date || 'N/A',
      health_score: healthScore,
      failure_pattern: failurePattern,
      summary_metrics: {
        avg_speed_mbps: Number(avgSpeed.toFixed(1)),
        avg_latency_ms: Number(avgLatency.toFixed(1)),
        avg_packet_loss_pct: Number(avgPacketLoss.toFixed(2)),
        total_disconnects: totalDisconnects,
        avg_signal_dbm: Number(avgSignal.toFixed(1)),
        avg_connected_devices: Number(avgDevices.toFixed(1))
      },
      complaints: routerComplaints,
      hourly_metrics: m.raw
    };
  });

  return processedList.sort((a, b) => a.health_score - b.health_score);
}

/**
 * Grounded AI Copilot Engine
 * Answers why a router is bad with actual numbers and 1 recommended fix without inventing data.
 */
function getCopilotDiagnosis(routerId, processedData, userQuestion = "") {
  const router = processedData.find(r => r.router_id.toLowerCase() === routerId.toLowerCase());
  
  if (!router) {
    return { error: `Router ${routerId} not found in database.` };
  }

  const m = router.summary_metrics;
  const complaints = router.complaints;

  let cause = "";
  let fix = "";
  let fixCategory = "";

  // Grounded diagnostic evaluation logic
  if (m.avg_signal_dbm < -70) {
    cause = `Weak RF coverage and signal attenuation (${m.avg_signal_dbm} dBm average signal across 24 hours).`;
    fix = "Relocate router to a higher, central position away from concrete walls and physical obstacles.";
    fixCategory = "Relocate Router";
  } else if (router.firmware_version === 'v1.9' || router.model === 'NX-500') {
    cause = `Known firmware bug in version ${router.firmware_version} causing high connection drops (${m.total_disconnects} total disconnects across 24 hours).`;
    fix = "Upgrade router firmware to latest stable version (v2.0+).";
    fixCategory = "Firmware Upgrade";
  } else if (m.avg_connected_devices > 20) {
    cause = `High device density (${m.avg_connected_devices} average connected devices) causing severe channel congestion.`;
    fix = "Deploy an additional access point to distribute load across channels.";
    fixCategory = "Deploy AP";
  } else if (router.health_score >= 70 && complaints.length > 0) {
    cause = `Router hardware and network metrics are healthy (Health Score: ${router.health_score}/100); complaints are isolated to client-side configuration or band selection.`;
    fix = "Provide user education on connecting to 5GHz band and updating local Wi-Fi drivers.";
    fixCategory = "User Education";
  } else if (router.health_score >= 70) {
    cause = `Router is performing optimally with normal health score (${router.health_score}/100), ${m.avg_speed_mbps} Mbps speed, and ${m.avg_latency_ms} ms latency.`;
    fix = "No action needed. Router telemetry is healthy.";
    fixCategory = "No Action Needed";
  } else {
    cause = `Hardware performance degradation resulting in ${m.avg_packet_loss_pct}% packet loss and ${m.avg_latency_ms} ms latency.`;
    fix = "Replace physical router unit with new Dual-Band Gigabit AC-1200 hardware.";
    fixCategory = "Replace Hardware";
  }

  return {
    router_id: router.router_id,
    model: router.model,
    firmware_version: router.firmware_version,
    building: router.building,
    room: router.room,
    health_score: router.health_score,
    status: router.health_score < 50 ? "CRITICAL" : router.health_score < 70 ? "WARNING" : "HEALTHY",
    failure_pattern: router.failure_pattern,
    user_question: userQuestion || `Why is router ${router.router_id} performing badly?`,
    cause: cause,
    recommended_fix: fix,
    fix_category: fixCategory,
    evidence: {
      avg_speed: `${m.avg_speed_mbps} Mbps`,
      avg_latency: `${m.avg_latency_ms} ms`,
      avg_packet_loss: `${m.avg_packet_loss_pct}%`,
      total_disconnects: m.total_disconnects,
      avg_signal: `${m.avg_signal_dbm} dBm`,
      avg_connected_devices: m.avg_connected_devices,
      complaint_count: complaints.length,
      complaint_samples: complaints.map(c => c.complaint_text)
    }
  };
}

module.exports = { processRouterData, getCopilotDiagnosis };