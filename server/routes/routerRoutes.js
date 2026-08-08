const express = require('express');
const router = express.Router();
const {
  getRankings,
  getRouterDetails,
  analyzeRouter,
  getFleetSummary
} = require('../controllers/routerController');

router.get('/rankings', getRankings);
router.get('/router/:id', getRouterDetails);
router.get('/copilot/:id', analyzeRouter);
router.post('/copilot', analyzeRouter);
router.get('/fleet/summary', getFleetSummary);

module.exports = router;
