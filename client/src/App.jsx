import { useEffect, useState } from "react";

import {
  Activity,
  AlertTriangle,
  BarChart2,
  CheckCircle2,
  ChevronRight,
  Filter,
  Gauge,
  Layers,
  PieChart,
  Radio,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Wifi,
  XCircle,
} from "lucide-react";

import RouterDetails from "./components/RouterDetails";
import { routers as mockRouters } from "./data/mockData";

import "./App.css";

function getStatusIcon(status) {
  if (status === "Critical" || status === "CRITICAL") {
    return <XCircle size={14} />;
  }
  if (status === "Warning" || status === "WARNING") {
    return <AlertTriangle size={14} />;
  }
  return <CheckCircle2 size={14} />;
}

function App() {
  const [routers, setRouters] = useState(mockRouters);
  const [selectedRouter, setSelectedRouter] = useState(mockRouters[0]);
  const [search, setSearch] = useState("");
  const [selectedBuilding, setSelectedBuilding] = useState("All");
  const [selectedFirmware, setSelectedFirmware] = useState("All");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const [fleetStats, setFleetStats] = useState({
    totalRouters: 10000,
    avgHealth: 94.2,
    atRiskCount: 127,
    criticalCount: 38,
    buildings: ["Hostel-A", "Hostel-B", "Main-Block", "Library", "Lab-Complex", "Staff-Qtrs"],
    firmwares: ["v1.9", "v2.0", "v2.8", "v3.0", "v5.1"],
    distribution: [
      { range: '0-20', count: 5 },
      { range: '21-40', count: 12 },
      { range: '41-60', count: 18 },
      { range: '61-80', count: 15 },
      { range: '81-100', count: 10 }
    ],
    failureClusters: [
      { pattern: "RF Attenuation / Dead Zone", count: 14 },
      { pattern: "Firmware Instability", count: 18 },
      { pattern: "High Device Congestion", count: 12 },
      { pattern: "Hardware Degradation", count: 11 },
      { pattern: "Client Configuration Issue", count: 5 }
    ]
  });

  // Load rankings and fleet summary from backend
  const loadData = async () => {
    try {
      setLoading(true);

      // Load fleet summary stats
      const summaryRes = await fetch("/fleet/summary");
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        setFleetStats(prev => ({
          ...prev,
          ...summaryData
        }));
      }

      // Build query string for rankings
      const params = new URLSearchParams();
      if (selectedBuilding !== "All") params.append("building", selectedBuilding);
      if (selectedFirmware !== "All") params.append("firmware", selectedFirmware);
      if (search) params.append("search", search);
      params.append("limit", "15");

      const response = await fetch(`/rankings?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Unable to load rankings from backend");
      }

      const payload = await response.json();
      const rows = payload.data || [];

      if (rows.length > 0) {
        const normalized = rows.map((row) => ({
          id: row.router_id,
          router_id: row.router_id,
          building: row.building,
          room: row.room,
          model: row.model,
          firmware: row.firmware || row.firmware_version,
          firmware_version: row.firmware_version || row.firmware,
          user_type: row.user_type || 'student',
          health: row.healthScore ?? row.health_score ?? 0,
          healthScore: row.healthScore ?? row.health_score ?? 0,
          health_score: row.healthScore ?? row.health_score ?? 0,
          failure_pattern: row.failure_pattern || 'Normal Operation',
          status: (row.healthScore ?? row.health_score) < 50 ? 'Critical' : (row.healthScore ?? row.health_score) < 70 ? 'Warning' : 'Healthy',
          summary_metrics: row.summary_metrics || {},
          complaints: row.complaint_count ? Array.from({ length: row.complaint_count }) : []
        }));

        setRouters(normalized);

        // Keep existing selected router if still in list, else pick first
        if (!selectedRouter || !normalized.find(r => (r.id || r.router_id) === (selectedRouter.id || selectedRouter.router_id))) {
          setSelectedRouter(normalized[0]);
        }
      }
    } catch (error) {
      console.warn("Using fallback data due to backend connectivity:", error.message);
      setRouters(mockRouters);
      if (!selectedRouter) setSelectedRouter(mockRouters[0]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedBuilding, selectedFirmware, search]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedBuilding("All");
    setSelectedFirmware("All");
  };

  return (
    <div className="app">
      {/* SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Wifi size={24} />
          </div>
          <div>
            <h1>Campus Router</h1>
            <span>HEALTH 360</span>
          </div>
        </div>

        <nav>
          <button
            type="button"
            className={`nav-item ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <Gauge size={18} />
            Overview
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "fleet" ? "active" : ""}`}
            onClick={() => setActiveTab("fleet")}
          >
            <Server size={18} />
            Router Fleet
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => setActiveTab("analytics")}
          >
            <BarChart2 size={18} />
            Failure Clusters
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-dot" />
            <div>
              <strong>System Operational</strong>
              <span>Data Engine Active (24h)</span>
            </div>
          </div>

          <div className="version">
            Campus Router 360
            <br />
            v1.0.0 · Hackathon Build
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="main">
        {/* TOP BAR */}
        <header className="topbar">
          <div>
            <div className="breadcrumb">NETWORK / CAMPUS HEALTH COMMAND CENTER</div>
            <h2>Router Health Command Center</h2>
            <p>Monitor 10,000 campus Wi-Fi routers, analyze failure patterns, and query AI copilot.</p>
          </div>

          <div className="top-actions">
            <button type="button" className="refresh-btn" onClick={loadData} title="Refresh Telemetry Data">
              <RefreshCw size={15} className={loading ? "spin" : ""} />
              Sync Telemetry
            </button>

            <div className="live-indicator">
              <span className="pulse-dot" />
              LIVE TELEMETRY
            </div>

            <div className="admin-avatar" title="IT Admin">
              IT
            </div>
          </div>
        </header>

        {/* FLEET METRIC CARDS */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <Server />
            </div>
            <div>
              <span>Total Fleet Size</span>
              <strong>{fleetStats.totalRouters?.toLocaleString() || "10,000"}</strong>
              <small>Active Wi-Fi routers</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <ShieldCheck />
            </div>
            <div>
              <span>Average Fleet Health</span>
              <strong>{fleetStats.avgHealth || "94.2"}%</strong>
              <small className="positive">Weighted 24h metrics</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <AlertTriangle />
            </div>
            <div>
              <span>At Risk Routers</span>
              <strong>{fleetStats.atRiskCount || "127"}</strong>
              <small>Health Score 50 - 70</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <XCircle />
            </div>
            <div>
              <span>Critical Action Required</span>
              <strong>{fleetStats.criticalCount || "38"}</strong>
              <small>Health Score &lt; 50</small>
            </div>
          </div>
        </section>

        {/* BONUS: FAILURE CLUSTERS & HEALTH DISTRIBUTION PANEL (Shown on Analytics tab or top) */}
        {activeTab === "analytics" && (
          <section className="panel bonus-panel">
            <div className="panel-header">
              <div>
                <div className="eyebrow">
                  <PieChart size={14} />
                  BONUS FEATURE
                </div>
                <h3>Failure Pattern Clustering & Health Distribution</h3>
                <p>Categorized root-cause clusters across 60 sampled campus routers.</p>
              </div>
            </div>

            <div className="analytics-grid">
              {/* CLUSTERS SUMMARY */}
              <div className="cluster-card">
                <h4>Failure Pattern Clusters</h4>
                <div className="cluster-list">
                  {fleetStats.failureClusters.map((cluster, idx) => (
                    <div key={idx} className="cluster-item">
                      <span className="cluster-name">{cluster.pattern}</span>
                      <div className="cluster-bar-container">
                        <div
                          className="cluster-bar"
                          style={{ width: `${Math.min(100, (cluster.count / 20) * 100)}%` }}
                        />
                      </div>
                      <span className="cluster-count">{cluster.count} routers</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* HEALTH DISTRIBUTION HISTOGRAM */}
              <div className="cluster-card">
                <h4>Fleet Health Score Distribution</h4>
                <div className="histogram-grid">
                  {fleetStats.distribution.map((bucket, idx) => (
                    <div key={idx} className="histo-col">
                      <div className="histo-bar-wrapper">
                        <div
                          className="histo-bar"
                          style={{ height: `${Math.min(100, (bucket.count / 25) * 100)}%` }}
                        />
                      </div>
                      <span className="histo-label">{bucket.range}</span>
                      <small className="histo-count">{bucket.count}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ROUTER FLEET TABLE & FILTERS */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <div className="eyebrow">
                <Radio size={14} />
                FLEET MONITORING & RANKINGS
              </div>
              <h3>Worst Performing Routers (Sustained Low Health)</h3>
              <p>Ranked by sustained 24-hour health score degradation. Click any router to open AI Copilot.</p>
            </div>

            <div className="filters-toolbar">
              {/* SEARCH */}
              <div className="search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Router ID or Building..."
                />
              </div>

              {/* BUILDING FILTER */}
              <div className="select-wrapper">
                <Filter size={14} className="select-icon" />
                <select
                  value={selectedBuilding}
                  onChange={(e) => setSelectedBuilding(e.target.value)}
                >
                  <option value="All">All Buildings</option>
                  {fleetStats.buildings?.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* FIRMWARE FILTER */}
              <div className="select-wrapper">
                <Layers size={14} className="select-icon" />
                <select
                  value={selectedFirmware}
                  onChange={(e) => setSelectedFirmware(e.target.value)}
                >
                  <option value="All">All Firmwares</option>
                  {fleetStats.firmwares?.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              {(search || selectedBuilding !== "All" || selectedFirmware !== "All") && (
                <button type="button" className="reset-btn" onClick={handleResetFilters}>
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* TABLE WRAPPER */}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>ROUTER ID</th>
                  <th>LOCATION</th>
                  <th>HEALTH SCORE</th>
                  <th>FAILURE PATTERN</th>
                  <th>STATUS</th>
                  <th>FIRMWARE</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="loading-cell">
                      <RefreshCw size={20} className="spin text-blue" />
                      <span>Loading fleet rankings...</span>
                    </td>
                  </tr>
                ) : routers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-cell">
                      No routers match the selected filters.
                    </td>
                  </tr>
                ) : (
                  routers.map((router, index) => {
                    const rId = router.router_id || router.id;
                    const isSelected = selectedRouter && (selectedRouter.router_id || selectedRouter.id) === rId;
                    const hScore = router.healthScore ?? router.health_score ?? router.health ?? 0;
                    const statusText = router.status || (hScore < 50 ? "Critical" : hScore < 70 ? "Warning" : "Healthy");

                    return (
                      <tr
                        key={rId}
                        className={isSelected ? "selected-row" : ""}
                        onClick={() => setSelectedRouter(router)}
                      >
                        <td className="rank">#{String(index + 1).padStart(2, "0")}</td>
                        <td>
                          <div className="router-name">
                            <div className="router-mini-icon">
                              <Wifi size={15} />
                            </div>
                            <strong>{rId}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="location">
                            <strong>{router.building}</strong>
                            <span>Room {router.room}</span>
                          </div>
                        </td>
                        <td>
                          <div className="health-cell">
                            <strong>{hScore}</strong>
                            <div className="health-bar">
                              <span
                                style={{ width: `${Math.max(5, Math.min(100, hScore))}%` }}
                                className={`bar-${statusText.toLowerCase()}`}
                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="pattern-tag">
                            {router.failure_pattern || "Normal Operation"}
                          </span>
                        </td>
                        <td>
                          <div className={`status badge-${statusText.toLowerCase()}`}>
                            {getStatusIcon(statusText)}
                            {statusText.toUpperCase()}
                          </div>
                        </td>
                        <td className="muted">{router.firmware || router.firmware_version || "N/A"}</td>
                        <td>
                          <ChevronRight size={17} className="chevron" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* SELECTED ROUTER DETAIL & AI COPILOT */}
        {selectedRouter && <RouterDetails router={selectedRouter} />}
      </main>
    </div>
  );
}

export default App;