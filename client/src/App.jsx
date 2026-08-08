import { useState } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Gauge,
  Radio,
  Search,
  Server,
  ShieldCheck,
  Wifi,
  XCircle,
} from "lucide-react";

import RouterDetails from "./components/RouterDetails";
import { routers } from "./data/mockData";

import "./App.css";

function getStatusIcon(status) {
  if (status === "Critical") {
    return <XCircle size={15} />;
  }

  if (status === "Poor") {
    return <AlertTriangle size={15} />;
  }

  if (status === "Warning") {
    return <AlertTriangle size={15} />;
  }

  return <CheckCircle2 size={15} />;
}

function App() {
  const [selectedRouter, setSelectedRouter] = useState(routers[0]);
  const [search, setSearch] = useState("");

  const filteredRouters = routers.filter((router) => {
    const query = search.toLowerCase();

    return (
      router.id.toLowerCase().includes(query) ||
      router.building.toLowerCase().includes(query)
    );
  });

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            <Wifi size={23} />
          </div>

          <div>
            <h1>Campus Router</h1>
            <span>HEALTH 360</span>
          </div>

        </div>

        <nav>

          <div className="nav-item active">
            <Gauge size={18} />
            Overview
          </div>

          <div className="nav-item">
            <Server size={18} />
            Router Fleet
          </div>

          <div className="nav-item">
            <Activity size={18} />
            Analytics
          </div>

        </nav>

        <div className="sidebar-bottom">

          <div className="system-card">

            <div className="system-dot" />

            <div>
              <strong>System Operational</strong>
              <span>All services online</span>
            </div>

          </div>

          <div className="version">
            Campus Router 360
            <br />
            v1.0.0
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        <header className="topbar">

          <div>

            <div className="breadcrumb">
              NETWORK / OVERVIEW
            </div>

            <h2>Router Health Command Center</h2>

            <p>
              Monitor campus connectivity and identify failing routers.
            </p>

          </div>

          <div className="top-actions">

            <div className="live-indicator">
              <span />
              LIVE
            </div>

            <div className="admin-avatar">
              AD
            </div>

          </div>

        </header>

        {/* STATISTICS */}

        <section className="stats-grid">

          <div className="stat-card">

            <div className="stat-icon blue">
              <Server />
            </div>

            <div>
              <span>Total Routers</span>
              <strong>10,000</strong>
              <small>Campus fleet</small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon green">
              <ShieldCheck />
            </div>

            <div>
              <span>Fleet Health</span>
              <strong>94.2%</strong>

              <small className="positive">
                ↑ 2.4% this week
              </small>

            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon orange">
              <AlertTriangle />
            </div>

            <div>
              <span>At Risk</span>
              <strong>127</strong>
              <small>Need attention</small>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon red">
              <XCircle />
            </div>

            <div>
              <span>Critical</span>
              <strong>38</strong>
              <small>Immediate action</small>
            </div>

          </div>

        </section>

        {/* ROUTER TABLE */}

        <section className="panel">

          <div className="panel-header">

            <div>

              <div className="eyebrow">
                <Radio size={14} />
                FLEET MONITORING
              </div>

              <h3>Worst Performing Routers</h3>

              <p>
                Ranked by sustained health degradation
              </p>

            </div>

            <div className="filters">

              <div className="search">

                <Search size={15} />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search router..."
                />

              </div>

            </div>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>#</th>
                  <th>ROUTER</th>
                  <th>LOCATION</th>
                  <th>HEALTH</th>
                  <th>STATUS</th>
                  <th>MODEL</th>
                  <th />
                </tr>

              </thead>

              <tbody>

                {filteredRouters.map((router, index) => (

                  <tr
                    key={router.id}
                    className={
                      selectedRouter.id === router.id
                        ? "selected-row"
                        : ""
                    }
                    onClick={() =>
                      setSelectedRouter(router)
                    }
                  >

                    <td className="rank">
                      {String(index + 1).padStart(2, "0")}
                    </td>

                    <td>

                      <div className="router-name">

                        <div className="router-mini-icon">
                          <Wifi size={15} />
                        </div>

                        <strong>
                          {router.id}
                        </strong>

                      </div>

                    </td>

                    <td>

                      <div className="location">

                        <strong>
                          {router.building}
                        </strong>

                        <span>
                          Room {router.room}
                        </span>

                      </div>

                    </td>

                    <td>

                      <div className="health-cell">

                        <strong>
                          {router.health}
                        </strong>

                        <div className="health-bar">

                          <span
                            style={{
                              width: `${router.health}%`,
                            }}
                          />

                        </div>

                      </div>

                    </td>

                    <td>

                      <div
                        className={`status ${router.status.toLowerCase()}`}
                      >

                        {getStatusIcon(router.status)}

                        {router.status}

                      </div>

                    </td>

                    <td className="muted">
                      {router.model}
                    </td>

                    <td>
                      <ChevronRight size={17} />
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

        {/* SELECTED ROUTER DETAILS */}

        <RouterDetails
          router={selectedRouter}
        />

      </main>

    </div>
  );
}

export default App;