export const routers = [
  {
    id: "R-1042",
    router_id: "R-1042",
    building: "Hostel-B",
    room: "198",
    model: "NX-500",
    firmware: "v1.9",
    firmware_version: "v1.9",
    user_type: "student",
    health: 19.0,
    healthScore: 19.0,
    status: "Critical",
    failure_pattern: "RF Attenuation / Dead Zone",
    speed: 11.7,
    latency: 131.3,
    packetLoss: 3.74,
    disconnects: 102,
    signal: -73.3,
    devices: 18.8,
    summary_metrics: {
      avg_speed_mbps: 11.7,
      avg_latency_ms: 131.3,
      avg_packet_loss_pct: 3.74,
      total_disconnects: 102,
      avg_signal_dbm: -73.3,
      avg_connected_devices: 18.8
    },
    complaints: [
      { ticket_id: "T-905", date: "2026-08-05", complaint_text: "Wi-Fi drops every evening during class" },
      { ticket_id: "T-912", date: "2026-08-04", complaint_text: "Speed is fine in morning, unusable at night" },
      { ticket_id: "T-918", date: "2026-08-02", complaint_text: "Router keeps disconnecting during online exam" },
      { ticket_id: "T-925", date: "2026-07-28", complaint_text: "Internet extremely slow after 8pm" }
    ]
  },
  {
    id: "R-1010",
    router_id: "R-1010",
    building: "Main-Block",
    room: "112",
    model: "NX-500",
    firmware: "v1.9",
    firmware_version: "v1.9",
    user_type: "staff",
    health: 19.4,
    healthScore: 19.4,
    status: "Critical",
    failure_pattern: "Firmware Instability",
    speed: 14.2,
    latency: 125.0,
    packetLoss: 4.12,
    disconnects: 98,
    signal: -68.5,
    devices: 16.2,
    summary_metrics: {
      avg_speed_mbps: 14.2,
      avg_latency_ms: 125.0,
      avg_packet_loss_pct: 4.12,
      total_disconnects: 98,
      avg_signal_dbm: -68.5,
      avg_connected_devices: 16.2
    },
    complaints: [
      { ticket_id: "T-903", date: "2026-08-02", complaint_text: "Router restarts on its own multiple times a day" },
      { ticket_id: "T-904", date: "2026-07-26", complaint_text: "Router keeps disconnecting during online exam" }
    ]
  },
  {
    id: "R-1050",
    router_id: "R-1050",
    building: "Staff-Qtrs",
    room: "405",
    model: "DIR-615",
    firmware: "v2.8",
    firmware_version: "v2.8",
    user_type: "staff",
    health: 19.8,
    healthScore: 19.8,
    status: "Critical",
    failure_pattern: "Hardware Degradation",
    speed: 15.0,
    latency: 118.0,
    packetLoss: 3.9,
    disconnects: 91,
    signal: -71.0,
    devices: 12.0,
    summary_metrics: {
      avg_speed_mbps: 15.0,
      avg_latency_ms: 118.0,
      avg_packet_loss_pct: 3.9,
      total_disconnects: 91,
      avg_signal_dbm: -71.0,
      avg_connected_devices: 12.0
    },
    complaints: [
      { ticket_id: "T-915", date: "2026-08-01", complaint_text: "Constant packet loss making zoom calls impossible" }
    ]
  },
  {
    id: "R-1034",
    router_id: "R-1034",
    building: "Hostel-A",
    room: "214",
    model: "TL-841N",
    firmware: "v3.0",
    firmware_version: "v3.0",
    user_type: "student",
    health: 20.2,
    healthScore: 20.2,
    status: "Critical",
    failure_pattern: "High Device Congestion",
    speed: 18.5,
    latency: 110.4,
    packetLoss: 3.2,
    disconnects: 85,
    signal: -65.2,
    devices: 28.5,
    summary_metrics: {
      avg_speed_mbps: 18.5,
      avg_latency_ms: 110.4,
      avg_packet_loss_pct: 3.2,
      total_disconnects: 85,
      avg_signal_dbm: -65.2,
      avg_connected_devices: 28.5
    },
    complaints: [
      { ticket_id: "T-920", date: "2026-08-03", complaint_text: "Slow connection when everyone returns to rooms" }
    ]
  },
  {
    id: "R-1002",
    router_id: "R-1002",
    building: "Hostel-A",
    room: "148",
    model: "TL-841N",
    firmware: "v3.0",
    firmware_version: "v3.0",
    user_type: "student",
    health: 21.1,
    healthScore: 21.1,
    status: "Critical",
    failure_pattern: "RF Attenuation / Dead Zone",
    speed: 19.2,
    latency: 105.0,
    packetLoss: 3.0,
    disconnects: 79,
    signal: -74.1,
    devices: 14.2,
    summary_metrics: {
      avg_speed_mbps: 19.2,
      avg_latency_ms: 105.0,
      avg_packet_loss_pct: 3.0,
      total_disconnects: 79,
      avg_signal_dbm: -74.1,
      avg_connected_devices: 14.2
    },
    complaints: [
      { ticket_id: "T-901", date: "2026-08-02", complaint_text: "Video calls freeze constantly" },
      { ticket_id: "T-902", date: "2026-07-29", complaint_text: "No signal in the corner of the room" }
    ]
  }
];

export const speedLatencyData = Array.from({ length: 24 }, (_, i) => ({
  time: `${String(i).padStart(2, '0')}:00`,
  speed: Number((12 + Math.random() * 25).toFixed(1)),
  latency: Number((80 + Math.random() * 60).toFixed(1))
}));

export const signalData = Array.from({ length: 24 }, (_, i) => ({
  time: `${String(i).padStart(2, '0')}:00`,
  signal: Number((-78 + Math.random() * 12).toFixed(1)),
  devices: Math.floor(12 + Math.random() * 10)
}));
