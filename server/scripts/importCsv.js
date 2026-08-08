const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const Router = require('../models/Router');
const Metric = require('../models/Metric');
const Complaint = require('../models/Complaint');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_router';

const importCsv = async () => {
  await mongoose.connect(MONGODB_URI);

  const routerDataPath = path.join(__dirname, '..', 'data', 'routers.csv');
  const metricsDataPath = path.join(__dirname, '..', 'data', 'metrics.csv');
  const complaintsDataPath = path.join(__dirname, '..', 'data', 'COMPLA_1.CSV');

  await Router.deleteMany({});
  await Metric.deleteMany({});
  await Complaint.deleteMany({});

  const routers = [];

  fs.createReadStream(routerDataPath)
    .pipe(csv())
    .on('data', (row) => {
      routers.push({
        router_id: row.router_id,
        model: row.model,
        firmware_version: row.firmware_version,
        building: row.building,
        room: row.room,
        user_type: row.user_type,
        issue_date: new Date(row.issue_date)
      });
    })
    .on('end', async () => {
      await Router.insertMany(routers);

      const metricRows = [];

      fs.createReadStream(metricsDataPath)
        .pipe(csv())
        .on('data', (row) => {
          metricRows.push({
            router_id: row.router_id,
            hour: new Date(row.hour),
            avg_speed_mbps: Number(row.avg_speed_mbps),
            latency_ms: Number(row.latency_ms),
            packet_loss_pct: Number(row.packet_loss_pct),
            disconnects: Number(row.disconnects),
            connected_devices: Number(row.connected_devices),
            signal_dbm: Number(row.signal_dbm)
          });
        })
        .on('end', async () => {
          await Metric.insertMany(metricRows);

          const complaintRows = [];

          fs.createReadStream(complaintsDataPath)
            .pipe(csv())
            .on('data', (row) => {
              complaintRows.push({
                ticket_id: row.ticket_id,
                router_id: row.router_id,
                date: new Date(row.date),
                complaint_text: row.complaint_text
              });
            })
            .on('end', async () => {
              await Complaint.insertMany(complaintRows);
              console.log('CSV data imported successfully');
              await mongoose.disconnect();
            });
        });
    });
};

importCsv().catch((error) => {
  console.error('CSV import failed:', error);
  mongoose.disconnect();
});
