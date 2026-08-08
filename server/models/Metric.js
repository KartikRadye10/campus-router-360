const mongoose = require('mongoose');

const metricSchema = new mongoose.Schema(
  {
    router_id: {
      type: String,
      required: true,
      index: true
    },
    hour: {
      type: Date,
      required: true
    },
    avg_speed_mbps: {
      type: Number,
      required: true
    },
    latency_ms: {
      type: Number,
      required: true
    },
    packet_loss_pct: {
      type: Number,
      required: true
    },
    disconnects: {
      type: Number,
      required: true
    },
    connected_devices: {
      type: Number,
      required: true
    },
    signal_dbm: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Metric', metricSchema);
