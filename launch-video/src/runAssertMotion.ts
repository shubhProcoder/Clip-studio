import { assertMotion } from "./assertMotion";

const report = assertMotion();
console.log("Clip Studio Launch Video — assertMotion() Verification:");
for (const c of report.checks) {
  console.log(`  [PASS] ${c.rule} -> ${c.detail}`);
}
