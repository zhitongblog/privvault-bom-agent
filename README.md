# PrivVault BOM Agent — Zero-Exposure Hardware BOM Privacy on Terminal 3 ADK + TEE

> Built for **Terminal 3 Build+Scale Agent Micro Grant** (`https://dorahacks.io/hackathon/t3-build-scale-grant/detail`)  
> **Live App & DID Analytics Dashboard**: `https://privvault.doaipm.com/`  
> **Public Source**: `https://github.com/zhitongblog/privvault-bom-agent`

**PrivVault BOM Agent** lets hardware founders, sourcing leads, and enterprise procurement teams seal confidential Bills of Materials (supplier names, factory unit costs, NDA quotes, lead times) inside a **`did:t3n`** privacy vault (`z:<tid>:bom_vault`) powered by **Terminal 3 ADK (`@terminal3/t3n-sdk`)** and a **Rust-to-WASM TEE contract** (`tee-contract/src/lib.rs`).

Delegated AI procurement/audit agents can query policy predicates (`within_max_bom_cost`, `meets_min_gross_margin`, `within_max_lead_time`, `all_parts_rohs_compliant`, `no_single_source_bottleneck`) and receive **strictly `true`/`false` booleans + a SHA-256 enclave attestation** — never seeing a single raw supplier name or dollar cost.

## Quick Start
```bash
npm install
npm test            # Zero-exposure privacy + HTTP lifecycle tests
npm run typecheck   # Strict TypeScript check
npm run deploy      # Cloudflare Workers Edge (privvault.doaipm.com)
T3N_API_KEY=... npm run t3n:check
```
