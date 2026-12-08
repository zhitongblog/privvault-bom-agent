export interface BomLineItem {
  partNumber: string;
  supplierName: string; // Confidential — never returned to AI agent
  unitCostUsd: number;  // Confidential — never returned to AI agent
  quantity: number;
  leadTimeWeeks: number;
  rohsCompliant: boolean;
  secondSourceAvailable: boolean;
}

export interface ConfidentialBomRecord {
  ownerDid: string; // did:t3n:...
  productName: string;
  targetRetailUsd: number;
  items: BomLineItem[];
  sealedAt: string;
  enclaveNamespace: string; // z:<tid>:bom_vault
  sealedCipherHash: string; // SHA-256 commitment
}

export interface PolicyRules {
  maxBomCostUsd?: number;
  minGrossMarginPct?: number;
  maxLeadTimeWeeks?: number;
  requireAllRohs?: boolean;
  requireSecondSource?: boolean;
}

export interface BooleanCheckResponse {
  ownerDid: string;
  agentDid: string;
  enclaveNamespace: string;
  t3nCreditsMetered: number;
  checkedAt: string;
  // ZERO raw costs, supplier names, or part numbers — strictly booleans!
  results: Record<string, boolean>;
  allPassed: boolean;
  attestationDigest: string;
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function sealBomRecord(
  ownerDid: string,
  productName: string,
  targetRetailUsd: number,
  items: BomLineItem[]
): Promise<ConfidentialBomRecord> {
  if (!ownerDid.startsWith("did:t3n:")) {
    throw new Error("ownerDid must be a valid did:t3n identifier");
  }
  if (!items.length) {
    throw new Error("items must contain at least one BOM line");
  }
  const sealedAt = new Date().toISOString();
  const tenantHash = (await sha256(ownerDid)).slice(0, 12);
  const enclaveNamespace = `z:${tenantHash}:bom_vault`;
  const sealedCipherHash = await sha256(JSON.stringify({ ownerDid, productName, targetRetailUsd, items, sealedAt }));

  return {
    ownerDid,
    productName,
    targetRetailUsd,
    items,
    sealedAt,
    enclaveNamespace,
    sealedCipherHash,
  };
}

/**
 * Mirrors the Rust/WASM TEE enclave `check(owner_did, rules)` function:
 * computes strictly boolean answers inside the enclave boundary without
 * ever leaking unit costs, BOM totals, or supplier identities to the caller.
 */
export async function evaluateEnclavePolicy(
  record: ConfidentialBomRecord,
  agentDid: string,
  rules: PolicyRules
): Promise<BooleanCheckResponse> {
  const totalBomCost = record.items.reduce((sum, i) => sum + i.unitCostUsd * i.quantity, 0);
  const grossMarginPct =
    record.targetRetailUsd > 0 ? ((record.targetRetailUsd - totalBomCost) / record.targetRetailUsd) * 100 : 0;
  const maxLead = Math.max(...record.items.map((i) => i.leadTimeWeeks));
  const allRohs = record.items.every((i) => i.rohsCompliant);
  const allDualSourced = record.items.every((i) => i.secondSourceAvailable);

  const results: Record<string, boolean> = {};
  if (typeof rules.maxBomCostUsd === "number") {
    results.within_max_bom_cost = totalBomCost <= rules.maxBomCostUsd;
  }
  if (typeof rules.minGrossMarginPct === "number") {
    results.meets_min_gross_margin = grossMarginPct >= rules.minGrossMarginPct;
  }
  if (typeof rules.maxLeadTimeWeeks === "number") {
    results.within_max_lead_time = maxLead <= rules.maxLeadTimeWeeks;
  }
  if (rules.requireAllRohs) {
    results.all_parts_rohs_compliant = allRohs;
  }
  if (rules.requireSecondSource) {
    results.no_single_source_bottleneck = allDualSourced;
  }

  const vals = Object.values(results);
  const allPassed = vals.length > 0 && vals.every(Boolean);
  const checkedAt = new Date().toISOString();
  const attestationDigest = await sha256(
    JSON.stringify({
      ownerDid: record.ownerDid,
      agentDid,
      sealedCipherHash: record.sealedCipherHash,
      results,
      checkedAt,
    })
  );

  return {
    ownerDid: record.ownerDid,
    agentDid,
    enclaveNamespace: record.enclaveNamespace,
    t3nCreditsMetered: 120, // Standard T3N enclave check metering estimate
    checkedAt,
    results,
    allPassed,
    attestationDigest,
  };
}
