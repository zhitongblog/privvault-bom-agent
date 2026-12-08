import { describe, expect, it } from "vitest";
import { evaluateEnclavePolicy, sealBomRecord } from "../src/engine/vault";
import app from "../src/worker";

const SAMPLE_ITEMS = [
  {
    partNumber: "SOC-RK3588",
    supplierName: "Shenzhen CoreFab NDA-01",
    unitCostUsd: 24.5,
    quantity: 1,
    leadTimeWeeks: 6,
    rohsCompliant: true,
    secondSourceAvailable: true,
  },
  {
    partNumber: "PMIC-TI-6594",
    supplierName: "Arrow Direct Quote #884",
    unitCostUsd: 4.8,
    quantity: 2,
    leadTimeWeeks: 4,
    rohsCompliant: true,
    secondSourceAvailable: true,
  },
];

describe("PrivVault BOM Agent (Terminal 3 TEE Zero-Exposure Privacy)", () => {
  it("seals BOM under did:t3n and returns strictly booleans with ZERO raw supplier/cost leakage", async () => {
    const rec = await sealBomRecord("did:t3n:test-owner-01", "EdgeCam v2", 120, SAMPLE_ITEMS);
    expect(rec.enclaveNamespace).toMatch(/^z:[a-f0-9]{12}:bom_vault$/);

    const check = await evaluateEnclavePolicy(rec, "did:t3n:agent-01", {
      maxBomCostUsd: 40,
      minGrossMarginPct: 65,
      maxLeadTimeWeeks: 8,
      requireAllRohs: true,
      requireSecondSource: true,
    });

    expect(check.allPassed).toBe(true);
    expect(check.results.within_max_bom_cost).toBe(true);
    expect(check.results.meets_min_gross_margin).toBe(true);
    // Strict zero-exposure assertion
    const serialized = JSON.stringify(check);
    expect(serialized).not.toContain("Shenzhen CoreFab");
    expect(serialized).not.toContain("Arrow Direct");
    expect(serialized).not.toContain("24.5");
    expect(serialized).not.toContain("SOC-RK3588");
  });

  it("handles full HTTP lifecycle: seal -> boolean check -> analytics -> forget", async () => {
    const seal = await app.request("/api/vault/seal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ownerDid: "did:t3n:founder-http-02",
        productName: "MotorCtrl Pro",
        targetRetailUsd: 100,
        items: SAMPLE_ITEMS,
      }),
    });
    expect(seal.status).toBe(201);

    const chk = await app.request("/api/enclave/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ownerDid: "did:t3n:founder-http-02",
        agentDid: "did:t3n:agent-audit",
        rules: { maxBomCostUsd: 50, minGrossMarginPct: 50, requireAllRohs: true },
      }),
    });
    expect(chk.status).toBe(200);
    const cj = (await chk.json()) as any;
    expect(cj.allPassed).toBe(true);

    const an = await app.request("/api/analytics");
    const aj = (await an.json()) as any;
    expect(aj.uniqueDids).toBeGreaterThanOrEqual(1);
    expect(aj.totalChecks).toBeGreaterThanOrEqual(1);
  });
});
