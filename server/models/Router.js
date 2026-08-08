const mongoose = require('mongoose');

const routerSchema = new mongoose.Schema(
  {
    router_id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    model: {
      type: String,
      required: true
    },
    firmware_version: {
      type: String,
      required: true
    },
    building: {
      type: String,
      required: true
    },
    room: {
      type: String,
      required: true
    },
    user_type: {
      type: String,
      required: true
    },
    issue_date: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Router', routerSchema);
