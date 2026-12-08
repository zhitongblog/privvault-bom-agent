export const APP_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>PrivVault BOM Agent — Zero-Exposure Hardware BOM Privacy on Terminal 3 TEE</title>
<style>
  :root {
    --bg:#070c10; --panel:#0f171f; --panel2:#14212d; --border:#233748;
    --text:#eaf3fa; --muted:#8ea8bc; --em:#2ee59d; --amber:#ffb838; --sky:#4cc2ff; --red:#ff5c6c;
    --mono: ui-monospace, "Cascadia Mono", Consolas, monospace;
    --sans: "Segoe UI", system-ui, -apple-system, sans-serif;
  }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font-family:var(--sans); }
  header { padding:14px 24px; border-bottom:1px solid var(--border); background:#0a1118; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; }
  .brand { display:flex; align-items:center; gap:12px; }
  .logo { width:36px; height:36px; border-radius:9px; border:1.5px solid var(--em); background:rgba(46,229,157,0.12); color:var(--em); display:grid; place-items:center; font-weight:800; }
  .brand h1 { margin:0; font-size:17px; }
  .brand p { margin:2px 0 0; font-size:12px; color:var(--muted); }
  .pill { padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--panel2); color:var(--muted); text-decoration:none; }
  .pill.live { border-color:rgba(46,229,157,0.5); color:var(--em); background:rgba(46,229,157,0.1); }
  .wrap { max-width:1400px; margin:0 auto; padding:20px 24px 48px; }
  .kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:18px; }
  @media (max-width:900px) { .kpis { grid-template-columns:repeat(2,1fr); } }
  .kpi { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:14px; }
  .kpi .l { font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; }
  .kpi .v { font-size:25px; font-weight:800; margin-top:6px; font-family:var(--mono); }
  .grid { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
  @media (max-width:1020px) { .grid { grid-template-columns:1fr; } }
  .card { background:var(--panel); border:1px solid var(--border); border-radius:14px; padding:16px; }
  .card h2 { margin:0 0 10px; font-size:13px; text-transform:uppercase; letter-spacing:.05em; color:var(--em); }
  label { display:block; font-size:12px; color:var(--muted); margin:9px 0 4px; }
  input, textarea { width:100%; background:#091017; border:1px solid var(--border); color:var(--text); border-radius:8px; padding:8px 10px; font-size:13px; }
  textarea { font-family:var(--mono); font-size:12px; min-height:175px; }
  .row2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .btn { background:var(--em); color:#04160e; border:0; border-radius:8px; padding:9px 14px; font-weight:700; font-size:13px; cursor:pointer; }
  .btn.sky { background:var(--sky); color:#04121b; }
  .btn.sec { background:var(--panel2); color:var(--text); border:1px solid var(--border); }
  pre { background:#060a0e; border:1px solid var(--border); border-radius:10px; padding:12px; font-family:var(--mono); font-size:12px; overflow-x:auto; color:#c8e0ee; }
  .bool-row { display:flex; justify-content:space-between; padding:8px 10px; border:1px solid var(--border); border-radius:8px; margin-bottom:7px; background:#0a1118; font-family:var(--mono); font-size:13px; }
  .pass { color:var(--em); font-weight:700; }
  .fail { color:var(--red); font-weight:700; }
  .muted { color:var(--muted); font-size:12px; }
</style>
</head>
<body>
<header>
  <div class="brand">
    <div class="logo">PV</div>
    <div>
      <h1>PrivVault BOM Agent</h1>
      <p>Zero-Exposure Confidential Hardware BOM &amp; Supplier Quote Vault on Terminal 3 ADK + TEE</p>
    </div>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <span class="pill live">&#9679; Terminal 3 ADK (@terminal3/t3n-sdk)</span>
    <span class="pill">Build+Scale Micro Grant</span>
    <a class="pill" href="/api/analytics" target="_blank">/api/analytics</a>
  </div>
</header>

<div class="wrap">
  <div class="kpis">
    <div class="kpi"><div class="l">Unique Owner DIDs (did:t3n)</div><div class="v" id="k-dids" style="color:var(--em)">0</div></div>
    <div class="kpi"><div class="l">Sealed Confidential Vaults</div><div class="v" id="k-vaults" style="color:var(--sky)">0</div></div>
    <div class="kpi"><div class="l">Zero-Exposure Checks Run</div><div class="v" id="k-checks" style="color:var(--text)">0</div></div>
    <div class="kpi"><div class="l">T3N Enclave Credits Metered</div><div class="v" id="k-credits" style="color:var(--amber)">0</div></div>
  </div>

  <div class="grid">
    <div class="card">
      <h2>1. Founder / Sourcing Team — Seal Confidential BOM to did:t3n Vault</h2>
      <div class="muted">Raw supplier names &amp; unit costs are sealed inside <code>z:&lt;tid&gt;:bom_vault</code>. Delegated AI agents NEVER see raw pricing or factory names.</div>
      <div class="row2">
        <div><label>Owner DID (did:t3n)</label><input id="ownerDid" value="did:t3n:founder-hangzhou-001" /></div>
        <div><label>Target Retail Price (USD)</label><input id="retailUsd" type="number" value="149" /></div>
      </div>
      <label>Product Name</label>
      <input id="productName" value="EdgeCam Pro v2 Hardware Module" />
      <label>Confidential BOM JSON (Supplier Names &amp; Unit Costs Stay Sealed Inside TEE)</label>
      <textarea id="bomJson">[
  {"partNumber":"SOC-RK3588","supplierName":"Shenzhen CoreFab NDA-01","unitCostUsd":24.5,"quantity":1,"leadTimeWeeks":6,"rohsCompliant":true,"secondSourceAvailable":true},
  {"partNumber":"PMIC-TI-6594","supplierName":"Arrow Direct Quote #884","unitCostUsd":4.8,"quantity":2,"leadTimeWeeks":4,"rohsCompliant":true,"secondSourceAvailable":true},
  {"partNumber":"CAM-IMX678","supplierName":"Sony Optics Private Tier-2","unitCostUsd":16.2,"quantity":1,"leadTimeWeeks":5,"rohsCompliant":true,"secondSourceAvailable":true}
]</textarea>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn" onclick="sealVault()">Seal BOM to T3N Vault</button>
        <button class="btn sec" onclick="randomDid()">New Unique DID</button>
      </div>
      <div id="sealOut" class="muted" style="margin-top:10px;font-family:var(--mono)"></div>
    </div>

    <div class="card">
      <h2>2. Delegated AI Agent — Run Zero-Exposure Boolean Policy Check</h2>
      <div class="muted">The AI procurement agent calls <code>POST /api/enclave/check</code> and receives ONLY <code>true/false</code> booleans + SHA-256 enclave attestation (zero raw pricing leakage).</div>
      <div class="row2">
        <div><label>Agent DID</label><input id="agentDid" value="did:t3n:agent-procurement-auditor" /></div>
        <div><label>Max BOM Cost Cap (USD)</label><input id="maxCost" type="number" value="60" /></div>
      </div>
      <div class="row2">
        <div><label>Min Gross Margin (%)</label><input id="minMargin" type="number" value="60" /></div>
        <div><label>Max Lead Time (Weeks)</label><input id="maxLead" type="number" value="8" /></div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn sky" onclick="runCheck()">Run AI Enclave Boolean Check</button>
      </div>
      <div id="boolList" style="margin-top:14px"></div>
      <h2 style="margin-top:16px">3. Raw Agent Response Payload (Proof of Zero PII/Cost Exposure)</h2>
      <pre id="rawOut">Click "Seal BOM" then "Run AI Enclave Boolean Check" to inspect the zero-exposure boolean response.</pre>
    </div>
  </div>
</div>

<script>
async function refreshAnalytics() {
  const res = await fetch("/api/analytics");
  const a = await res.json();
  document.getElementById("k-dids").textContent = a.uniqueDids;
  document.getElementById("k-vaults").textContent = a.sealedVaults;
  document.getElementById("k-checks").textContent = a.totalChecks;
  document.getElementById("k-credits").textContent = a.totalCreditsMetered.toLocaleString();
}

function randomDid() {
  document.getElementById("ownerDid").value = "did:t3n:builder-" + Math.random().toString(36).slice(2, 8);
}

async function sealVault() {
  const res = await fetch("/api/vault/seal", {
    method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      ownerDid: document.getElementById("ownerDid").value.trim(),
      productName: document.getElementById("productName").value.trim(),
      targetRetailUsd: Number(document.getElementById("retailUsd").value),
      items: JSON.parse(document.getElementById("bomJson").value)
    })
  });
  const d = await res.json();
  document.getElementById("sealOut").textContent = res.ok
    ? \`SEALED namespace=\${d.enclaveNamespace} | cipher=\${d.sealedCipherHash.slice(0,24)}... | credits=1100\`
    : "Error: " + JSON.stringify(d);
  refreshAnalytics();
}

async function runCheck() {
  const res = await fetch("/api/enclave/check", {
    method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      ownerDid: document.getElementById("ownerDid").value.trim(),
      agentDid: document.getElementById("agentDid").value.trim(),
      rules: {
        maxBomCostUsd: Number(document.getElementById("maxCost").value),
        minGrossMarginPct: Number(document.getElementById("minMargin").value),
        maxLeadTimeWeeks: Number(document.getElementById("maxLead").value),
        requireAllRohs: true,
        requireSecondSource: true
      }
    })
  });
  const d = await res.json();
  document.getElementById("rawOut").textContent = JSON.stringify(d, null, 2);
  if (d.results) {
    document.getElementById("boolList").innerHTML = Object.entries(d.results).map(([k, v]) =>
      \`<div class="bool-row"><span>\${k}</span><span class="\${v ? 'pass' : 'fail'}">\${v ? 'TRUE (PASS)' : 'FALSE (FAIL)'}</span></div>\`
    ).join("");
  }
  refreshAnalytics();
}

refreshAnalytics();
</script>
</body>
</html>`;
