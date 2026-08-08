const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    ticket_id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    router_id: {
      type: String,
      required: true,
      index: true
    },
    date: {
      type: Date,
      required: true
    },
    complaint_text: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Complaint', complaintSchema);
