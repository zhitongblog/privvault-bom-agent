/**
 * Live Terminal 3 ADK (@terminal3/t3n-sdk) Testnet Bridge
 * Run once T3N_API_KEY is claimed from https://www.terminal3.io/claim-page:
 *   T3N_API_KEY=... npm run t3n:check
 */
import * as t3n from "@terminal3/t3n-sdk";

const T3N_ENDPOINT = process.env.T3N_ENDPOINT ?? "https://cn-api.sg.testnet.t3n.terminal3.io";
const T3N_API_KEY = process.env.T3N_API_KEY ?? "";

async function main() {
  console.log("Loaded @terminal3/t3n-sdk exports:", Object.keys(t3n).slice(0, 15));
  console.log("Target T3N Testnet Endpoint:", T3N_ENDPOINT);

  if (!T3N_API_KEY) {
    console.log("T3N_API_KEY not set yet. Claim your instant free developer key + test credits at https://www.terminal3.io/claim-page and export T3N_API_KEY.");
    return;
  }

  // Verify endpoint connectivity with T3N API key
  const resp = await fetch(`${T3N_ENDPOINT}/health`, {
    headers: { Authorization: `Bearer ${T3N_API_KEY}` },
  });
  console.log("T3N Testnet HTTP response:", resp.status);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
