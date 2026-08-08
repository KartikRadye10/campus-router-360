const express = require('express');
const router = express.Router();
const {
  getRankings,
  getRouterDetails,
  analyzeRouter
} = require('../controllers/routerController');

router.get('/rankings', getRankings);
router.get('/router/:id', getRouterDetails);
router.get('/copilot/:id', analyzeRouter);

module.exports = router;
