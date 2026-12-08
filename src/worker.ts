import { Hono } from "hono";
import { ConfidentialBomRecord, evaluateEnclavePolicy, sealBomRecord } from "./engine/vault";
import { APP_HTML } from "./ui/appHtml";

const app = new Hono();
const vaults = new Map<string, ConfidentialBomRecord>();
let totalChecks = 0;
let totalCreditsMetered = 0;

app.get("/", (c) => c.html(APP_HTML));

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    service: "privvault-bom-agent",
    version: "1.0.0",
    sdk: "@terminal3/t3n-sdk",
    t3nTestnetHost: "https://cn-api.sg.testnet.t3n.terminal3.io",
    timestamp: new Date().toISOString(),
  })
);

app.get("/api/analytics", (c) =>
  c.json({
    uniqueDids: vaults.size,
    sealedVaults: vaults.size,
    totalChecks,
    totalCreditsMetered,
    activeNamespaces: Array.from(vaults.values()).map((v) => ({
      ownerDid: v.ownerDid,
      enclaveNamespace: v.enclaveNamespace,
      sealedAt: v.sealedAt,
    })),
  })
);

app.post("/api/vault/seal", async (c) => {
  try {
    const body = await c.req.json();
    const record = await sealBomRecord(
      String(body?.ownerDid || ""),
      String(body?.productName || "Confidential BOM"),
      Number(body?.targetRetailUsd || 0),
      Array.isArray(body?.items) ? body.items : []
    );
    vaults.set(record.ownerDid, record);
    totalCreditsMetered += 1100; // Initial vault provisioning + seal metering
    // Never echo raw items back in response
    return c.json(
      {
        ok: true,
        ownerDid: record.ownerDid,
        productName: record.productName,
        enclaveNamespace: record.enclaveNamespace,
        sealedCipherHash: record.sealedCipherHash,
        sealedAt: record.sealedAt,
        itemCount: record.items.length,
        t3nCreditsMetered: 1100,
      },
      201
    );
  } catch (err: any) {
    return c.json({ error: err?.message || "Invalid vault payload" }, 400);
  }
});

app.post("/api/enclave/check", async (c) => {
  try {
    const body = await c.req.json();
    const ownerDid = String(body?.ownerDid || "");
    const agentDid = String(body?.agentDid || "did:t3n:agent-default");
    const record = vaults.get(ownerDid);
    if (!record) {
      return c.json({ error: "vault_not_found_for_did", hint: "Seal a BOM via POST /api/vault/seal first" }, 404);
    }
    const check = await evaluateEnclavePolicy(record, agentDid, body?.rules || {});
    totalChecks++;
    totalCreditsMetered += check.t3nCreditsMetered;
    return c.json(check, 200);
  } catch (err: any) {
    return c.json({ error: err?.message || "Check failed" }, 400);
  }
});

app.delete("/api/vault/:did", (c) => {
  const did = decodeURIComponent(c.req.param("did"));
  const existed = vaults.delete(did);
  return c.json({ ok: true, forgotten: existed, ownerDid: did });
});

export default app;
