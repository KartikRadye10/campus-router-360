import {
  Activity,
  MessageSquare,
  Wifi,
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
} from "recharts";

import {
  speedLatencyData,
  signalData,
} from "../data/mockData";

function RouterDetails({ router }) {
  return (
    <section className="panel detail-panel">

      <div className="panel-header">

        <div>
          <div className="eyebrow">
            ROUTER DETAILS
          </div>

          <h3>{router.id}</h3>

          <p>
            {router.building} · Room {router.room}
          </p>
        </div>

        <div
          className={`status ${router.status.toLowerCase()}`}
        >
          {router.status}
        </div>

      </div>

      {/* ROUTER SUMMARY */}

      <div className="router-summary">

        <div className="health-score">

          <div
            className="score-ring"
            style={{
              "--score": `${router.health * 3.6}deg`,
            }}
          >
            <div>
              <strong>{router.health}</strong>
              <span>/100</span>
            </div>
          </div>

          <div>
            <span>HEALTH SCORE</span>
            <strong>{router.status}</strong>
          </div>

        </div>

        <div className="router-meta">

          <div>
            <span>MODEL</span>
            <strong>{router.model}</strong>
          </div>

          <div>
            <span>FIRMWARE</span>
            <strong>{router.firmware}</strong>
          </div>

          <div>
            <span>DEVICES</span>
            <strong>{router.devices}</strong>
          </div>

        </div>

      </div>

      {/* METRIC CARDS */}

      <div className="metrics-grid">

        <Metric
          label="DOWNLOAD SPEED"
          value={`${router.speed} Mbps`}
        />

        <Metric
          label="LATENCY"
          value={`${router.latency} ms`}
        />

        <Metric
          label="PACKET LOSS"
          value={`${router.packetLoss}%`}
        />

        <Metric
          label="DISCONNECTS"
          value={router.disconnects}
        />

      </div>

      {/* CHART 1 */}

      <div className="chart-card">

        <div className="chart-title">

          <div>
            <span>PERFORMANCE TREND</span>
            <strong>Speed vs Latency</strong>
          </div>

          <div className="chart-legend">
            <span className="legend-speed" />
            Speed
            <span className="legend-latency" />
            Latency
          </div>

        </div>

        <ResponsiveContainer width="100%" height={220}>

          <LineChart data={speedLatencyData}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1b2638"
            />

            <XAxis
              dataKey="time"
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
            />

            <Tooltip
              contentStyle={{
                background: "#0d1422",
                border: "1px solid #26354a",
                borderRadius: "10px",
                color: "#fff",
              }}
            />

            <Line
              type="monotone"
              dataKey="speed"
              stroke="#38bdf8"
              strokeWidth={3}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="latency"
              stroke="#f59e0b"
              strokeWidth={3}
              dot={false}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

      {/* CHART 2 */}

      <div className="chart-card">

        <div className="chart-title">

          <div>
            <span>CONNECTIVITY</span>
            <strong>Signal Strength</strong>
          </div>

          <Wifi size={17} />

        </div>

        <ResponsiveContainer width="100%" height={190}>

          <LineChart data={signalData}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1b2638"
            />

            <XAxis
              dataKey="time"
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
            />

            <Tooltip
              contentStyle={{
                background: "#0d1422",
                border: "1px solid #26354a",
                borderRadius: "10px",
                color: "#fff",
              }}
            />

            <Line
              type="monotone"
              dataKey="signal"
              stroke="#22c55e"
              strokeWidth={3}
              dot={false}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

      {/* COMPLAINTS */}

      <div className="complaints">

        <div className="section-title">

          <MessageSquare size={17} />

          <strong>User Complaints</strong>

          <span>
            {router.complaints.length}
          </span>

        </div>

        {router.complaints.length === 0 ? (

          <div className="no-complaints">
            No active complaints for this router.
          </div>

        ) : (

          router.complaints.map((complaint, index) => (

            <div
              className="complaint"
              key={index}
            >

              <div className="complaint-icon">
                <MessageSquare size={14} />
              </div>

              <div>
                <strong>{complaint}</strong>

                <span>
                  Reported by campus user
                </span>
              </div>

            </div>

          ))

        )}

      </div>

    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric-card">

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

      <Activity size={18} />

    </div>
  );
}

export default RouterDetails;