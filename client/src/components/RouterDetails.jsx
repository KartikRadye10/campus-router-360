import { useState, useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Layers,
  MessageSquare,
  Radio,
  RefreshCw,
  Send,
  ShieldCheck,
  Signal,
  Sparkles,
  Wifi,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

import { speedLatencyData as fallbackSpeedData, signalData as fallbackSignalData } from "../data/mockData";

function RouterDetails({ router }) {
  const [copilotQuery, setCopilotQuery] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotData, setCopilotData] = useState(null);
  const [hourlyMetrics, setHourlyMetrics] = useState([]);
  const [complaintsList, setComplaintsList] = useState([]);

  // Fetch full details & initial copilot analysis when router changes
  useEffect(() => {
    if (!router?.id && !router?.router_id) return;
    const routerId = router.router_id || router.id;

    const fetchDetailsAndDiagnosis = async () => {
      setCopilotLoading(true);
      try {
        // Fetch detailed metric timeline & complaints
        const detailRes = await fetch(`/router/${routerId}`);
        if (detailRes.ok) {
          const detail = await detailRes.json();
          if (detail.metrics && detail.metrics.length > 0) {
            setHourlyMetrics(detail.metrics);
          } else {
            setHourlyMetrics([]);
          }
          if (detail.complaints) {
            setComplaintsList(detail.complaints);
          } else {
            setComplaintsList(router.complaints || []);
          }
        }

        // Fetch AI Copilot diagnosis
        const copilotRes = await fetch(`/copilot/${routerId}`);
        if (copilotRes.ok) {
          const copilotResult = await copilotRes.json();
          setCopilotData(copilotResult);
        }
      } catch (err) {
        console.error("Failed to load router details/copilot data:", err);
      } finally {
        setCopilotLoading(false);
      }
    };

    fetchDetailsAndDiagnosis();
  }, [router]);

  const handleCopilotSubmit = async (e, customQuestion = null) => {
    if (e) e.preventDefault();
    const routerId = router.router_id || router.id;
    const q = customQuestion !== null ? customQuestion : copilotQuery;

    setCopilotLoading(true);
    try {
      const res = await fetch(`/copilot/${routerId}?question=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setCopilotData(data);
      }
    } catch (err) {
      console.error("Copilot request error:", err);
    } finally {
      setCopilotLoading(false);
    }
  };

  if (!router) {
    return (
      <section className="panel detail-panel empty-selection">
        <div className="empty-state">
          <Wifi size={48} className="muted-icon" />
          <h3>Select a router from the fleet list</h3>
          <p>View real-time telemetry, 24h performance trends, and AI Copilot diagnostics.</p>
        </div>
      </section>
    );
  }

  const routerId = router.router_id || router.id;
  const healthScore = router.healthScore ?? router.health_score ?? router.health ?? 0;
  const status = healthScore < 50 ? "Critical" : healthScore < 70 ? "Warning" : "Healthy";
  const metrics = router.summary_metrics || {};

  const speedVal = metrics.avg_speed_mbps ?? router.speed ?? 0;
  const latencyVal = metrics.avg_latency_ms ?? router.latency ?? 0;
  const lossVal = metrics.avg_packet_loss_pct ?? router.packetLoss ?? 0;
  const discVal = metrics.total_disconnects ?? router.disconnects ?? 0;
  const signalVal = metrics.avg_signal_dbm ?? router.signal ?? -70;
  const devicesVal = metrics.avg_connected_devices ?? router.devices ?? 0;

  const chartData = hourlyMetrics.length > 0 ? hourlyMetrics : fallbackSpeedData;
  const signalChartData = hourlyMetrics.length > 0 ? hourlyMetrics : fallbackSignalData;

  const complaints = complaintsList.length > 0 ? complaintsList : (router.complaints || []);

  return (
    <section className="panel detail-panel">
      {/* PANEL HEADER */}
      <div className="panel-header detail-header">
        <div>
          <div className="eyebrow">
            <Radio size={14} />
            ROUTER TELEMETRY & DIAGNOSTICS
          </div>

          <div className="router-title-row">
            <h3>{routerId}</h3>
            <span className="building-badge">{router.building} · Room {router.room}</span>
            {router.failure_pattern && (
              <span className="failure-pattern-badge">
                <AlertTriangle size={12} />
                {router.failure_pattern}
              </span>
            )}
          </div>
        </div>

        <div className={`status badge-${status.toLowerCase()}`}>
          {status === "Critical" && <XCircle size={15} />}
          {status === "Warning" && <AlertTriangle size={15} />}
          {status === "Healthy" && <CheckCircle2 size={15} />}
          {status.toUpperCase()}
        </div>
      </div>

      {/* ROUTER SUMMARY HERO CARD */}
      <div className="router-summary-hero">
        <div className="health-score-container">
          <div
            className={`score-ring score-${status.toLowerCase()}`}
            style={{ "--score-deg": `${(healthScore / 100) * 360}deg` }}
          >
            <div className="score-inner">
              <strong>{healthScore}</strong>
              <span>/ 100</span>
            </div>
          </div>

          <div className="score-label">
            <span>HEALTH SCORE</span>
            <strong className={`text-${status.toLowerCase()}`}>{status.toUpperCase()}</strong>
            <small>Weighted 24h formula</small>
          </div>
        </div>

        <div className="router-specs-grid">
          <div className="spec-item">
            <Cpu size={16} />
            <div>
              <span>MODEL</span>
              <strong>{router.model || "N/A"}</strong>
            </div>
          </div>

          <div className="spec-item">
            <Layers size={16} />
            <div>
              <span>FIRMWARE</span>
              <strong>{router.firmware_version || router.firmware || "N/A"}</strong>
            </div>
          </div>

          <div className="spec-item">
            <Signal size={16} />
            <div>
              <span>USER TYPE</span>
              <strong className="capitalize">{router.user_type || "Student"}</strong>
            </div>
          </div>

          <div className="spec-item">
            <MessageSquare size={16} />
            <div>
              <span>COMPLAINTS</span>
              <strong>{complaints.length} tickets</strong>
            </div>
          </div>
        </div>
      </div>

      {/* METRICS CARDS GRID */}
      <div className="metrics-grid">
        <MetricCard label="AVG SPEED" value={`${speedVal} Mbps`} sub="Target: >30 Mbps" icon={<Activity size={18} />} color="blue" />
        <MetricCard label="AVG LATENCY" value={`${latencyVal} ms`} sub="Target: <40 ms" icon={<Zap size={18} />} color="orange" />
        <MetricCard label="PACKET LOSS" value={`${lossVal}%`} sub="Target: <1.0%" icon={<AlertTriangle size={18} />} color="red" />
        <MetricCard label="TOTAL DISCONNECTS" value={discVal} sub="24-hour total" icon={<XCircle size={18} />} color="purple" />
        <MetricCard label="AVG SIGNAL" value={`${signalVal} dBm`} sub="Target: > -65 dBm" icon={<Wifi size={18} />} color="green" />
        <MetricCard label="CONNECTED DEVICES" value={devicesVal} sub="24-hour average" icon={<Signal size={18} />} color="cyan" />
      </div>

      {/* AI COPILOT CARD */}
      <div className="copilot-card">
        <div className="copilot-header">
          <div className="copilot-title">
            <div className="copilot-icon-glow">
              <Bot size={22} />
            </div>
            <div>
              <h4>AI Copilot Diagnostic Engine</h4>
              <span>Grounded in actual 24h telemetry & complaint dataset</span>
            </div>
          </div>
          <span className="copilot-badge">
            <Sparkles size={13} />
            AGENTIC AI
          </span>
        </div>

        {/* QUICK PRESET PROMPT BUTTONS */}
        <div className="quick-prompts">
          <span>Quick Prompts:</span>
          <button
            type="button"
            className="prompt-chip"
            onClick={() => {
              setCopilotQuery(`Why is router ${routerId} performing badly?`);
              handleCopilotSubmit(null, `Why is router ${routerId} performing badly?`);
            }}
          >
            Why is router {routerId} bad?
          </button>
          <button
            type="button"
            className="prompt-chip"
            onClick={() => {
              setCopilotQuery(`What is the recommended fix for ${routerId}?`);
              handleCopilotSubmit(null, `What is the recommended fix for ${routerId}?`);
            }}
          >
            What is the recommended fix?
          </button>
          <button
            type="button"
            className="prompt-chip"
            onClick={() => {
              setCopilotQuery(`Are complaints client-side or hardware issues?`);
              handleCopilotSubmit(null, `Are complaints client-side or hardware issues?`);
            }}
          >
            Client vs Hardware issue?
          </button>
        </div>

        {/* QUESTION INPUT BOX */}
        <form className="copilot-input-form" onSubmit={handleCopilotSubmit}>
          <div className="input-wrapper">
            <HelpCircle size={17} className="input-icon" />
            <input
              type="text"
              value={copilotQuery}
              onChange={(e) => setCopilotQuery(e.target.value)}
              placeholder={`Ask copilot about router ${routerId}...`}
            />
            <button type="submit" className="send-btn" disabled={copilotLoading}>
              {copilotLoading ? <RefreshCw size={16} className="spin" /> : <Send size={16} />}
              Ask Copilot
            </button>
          </div>
        </form>

        {/* COPILOT DIAGNOSIS DISPLAY */}
        {copilotLoading ? (
          <div className="copilot-loading">
            <RefreshCw size={24} className="spin text-blue" />
            <span>Analyzing dataset metrics & complaints...</span>
          </div>
        ) : copilotData ? (
          <div className="copilot-result">
            <div className="copilot-meta-row">
              <span className={`status-pill pill-${copilotData.status?.toLowerCase()}`}>
                {copilotData.status}
              </span>
              {copilotData.failure_pattern && (
                <span className="pattern-pill">
                  Pattern: {copilotData.failure_pattern}
                </span>
              )}
            </div>

            <div className="copilot-section">
              <div className="section-label">
                <AlertTriangle size={15} />
                ROOT CAUSE IDENTIFIED:
              </div>
              <p className="cause-text">{copilotData.cause}</p>
            </div>

            <div className="copilot-section">
              <div className="section-label">
                <Activity size={15} />
                DATASET EVIDENCE (24-HOUR TELEMETRY):
              </div>
              <div className="evidence-grid">
                <div className="evidence-chip">
                  <span>Speed</span>
                  <strong>{copilotData.evidence?.avg_speed}</strong>
                </div>
                <div className="evidence-chip">
                  <span>Latency</span>
                  <strong>{copilotData.evidence?.avg_latency}</strong>
                </div>
                <div className="evidence-chip">
                  <span>Packet Loss</span>
                  <strong>{copilotData.evidence?.avg_packet_loss}</strong>
                </div>
                <div className="evidence-chip">
                  <span>Disconnects</span>
                  <strong>{copilotData.evidence?.total_disconnects}</strong>
                </div>
                <div className="evidence-chip">
                  <span>Signal</span>
                  <strong>{copilotData.evidence?.avg_signal}</strong>
                </div>
                <div className="evidence-chip">
                  <span>Devices</span>
                  <strong>{copilotData.evidence?.avg_connected_devices}</strong>
                </div>
                <div className="evidence-chip">
                  <span>Complaints</span>
                  <strong>{copilotData.evidence?.complaint_count} ticket(s)</strong>
                </div>
              </div>
            </div>

            <div className="copilot-section fix-section">
              <div className="section-label text-green">
                <Wrench size={15} />
                RECOMMENDED SINGLE ACTION FIX:
              </div>
              <div className="fix-box">
                <span className="fix-badge">{copilotData.fix_category || "Recommended Action"}</span>
                <p className="fix-text">{copilotData.recommended_fix}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="copilot-placeholder">
            Click a prompt above or type a custom question to query the AI Copilot.
          </div>
        )}
      </div>

      {/* CHART 1: SPEED VS LATENCY */}
      <div className="chart-card">
        <div className="chart-title">
          <div>
            <span>24-HOUR TELEMETRY TREND</span>
            <strong>Speed (Mbps) vs Latency (ms)</strong>
          </div>
          <div className="chart-legend">
            <span className="legend-dot speed-dot" /> Speed
            <span className="legend-dot latency-dot" /> Latency
          </div>
        </div>

        <ResponsiveContainer width="100%" height={230}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" stroke="#64748b" tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#f8fafc",
                boxShadow: "0 10px 25px rgba(0,0,0,0.5)"
              }}
            />
            <Area type="monotone" dataKey="speed" stroke="#38bdf8" strokeWidth={2.5} fillOpacity={1} fill="url(#speedGrad)" name="Speed (Mbps)" />
            <Area type="monotone" dataKey="latency" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#latencyGrad)" name="Latency (ms)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* CHART 2: SIGNAL STRENGTH & CONNECTED DEVICES */}
      <div className="chart-card">
        <div className="chart-title">
          <div>
            <span>RF & CONGESTION TELEMETRY</span>
            <strong>Signal Strength (dBm) & Connected Devices</strong>
          </div>
          <div className="chart-legend">
            <span className="legend-dot signal-dot" /> Signal (dBm)
            <span className="legend-dot device-dot" /> Devices
          </div>
        </div>

        <ResponsiveContainer width="100%" height={210}>
          <LineChart data={signalChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" stroke="#64748b" tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#f8fafc"
              }}
            />
            <Line type="monotone" dataKey="signal" stroke="#22c55e" strokeWidth={2.5} dot={false} name="Signal (dBm)" />
            <Line type="monotone" dataKey="devices" stroke="#a855f7" strokeWidth={2.5} dot={false} name="Connected Devices" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* COMPLAINTS SECTION */}
      <div className="complaints-section">
        <div className="section-title">
          <MessageSquare size={18} />
          <strong>Linked User Complaint Tickets</strong>
          <span className="complaint-count-badge">{complaints.length}</span>
        </div>

        {complaints.length === 0 ? (
          <div className="no-complaints">
            <ShieldCheck size={20} className="text-green" />
            <span>No active user complaint tickets for this router.</span>
          </div>
        ) : (
          <div className="complaints-list">
            {complaints.map((item, idx) => (
              <div key={idx} className="complaint-card">
                <div className="complaint-header">
                  <span className="ticket-id">{item.ticket_id || `Ticket #${idx + 1}`}</span>
                  <span className="ticket-date">{item.date || "Recent"}</span>
                </div>
                <p className="complaint-text">"{item.complaint_text || item}"</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function MetricCard({ label, value, sub, icon, color }) {
  return (
    <div className={`metric-card border-${color}`}>
      <div className="metric-info">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{sub}</small>
      </div>
      <div className={`metric-icon icon-${color}`}>{icon}</div>
    </div>
  );
}

export default RouterDetails;