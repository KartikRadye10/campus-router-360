const { processRouterData, getCopilotDiagnosis } = require('./copilotEngine');

console.log("==========================================");
console.log("   RUNNING AI & DATA ENGINE TEST SUITE    ");
console.log("==========================================");

const dataset = processRouterData();
console.log(`\n✅ Loaded and processed ${dataset.length} routers successfully.`);

console.log("\n--- WORST 5 PERFORMING ROUTERS ---");
dataset.slice(0, 5).forEach((r, idx) => {
  console.log(`${idx + 1}. ${r.router_id} | Building: ${r.building} | Health Score: ${r.health_score}`);
});

console.log("\n--- AI COPILOT TEST: UNHEALTHY ROUTER (R-1042) ---");
console.log(JSON.stringify(getCopilotDiagnosis('R-1042', dataset), null, 2));

console.log("\n--- AI COPILOT TEST: HEALTHY ROUTER (R-1051) ---");
console.log(JSON.stringify(getCopilotDiagnosis('R-1051', dataset), null, 2));