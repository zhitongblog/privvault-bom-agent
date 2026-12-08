//! Terminal 3 TEE Enclave Contract (Rust -> wasm32-wasip2)
//! Mirrors Terminal-3/agent-vault-starter for Zero-Exposure Hardware BOM & Supplier Quote Privacy.
//! Raw unit costs and supplier names remain sealed inside z:<tid>:bom_vault;
//! delegated AI agents only receive boolean answers (`true`/`false`) to policy checks.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BomLineItem {
    pub part_number: String,
    pub supplier_name: String,
    pub unit_cost_cents: u64,
    pub quantity: u64,
    pub lead_time_weeks: u32,
    pub rohs_compliant: bool,
    pub second_source_available: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BomVaultRecord {
    pub product_name: String,
    pub target_retail_cents: u64,
    pub items: Vec<BomLineItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BomPolicyRules {
    pub max_bom_cost_cents: Option<u64>,
    pub min_gross_margin_bps: Option<u64>, // e.g. 5500 = 55.00%
    pub max_lead_time_weeks: Option<u32>,
    pub require_all_rohs: Option<bool>,
    pub require_second_source: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BomCheckResult {
    pub within_max_bom_cost: Option<bool>,
    pub meets_min_gross_margin: Option<bool>,
    pub within_max_lead_time: Option<bool>,
    pub all_parts_rohs_compliant: Option<bool>,
    pub no_single_source_bottleneck: Option<bool>,
}

pub fn evaluate_bom_policy(record: &BomVaultRecord, rules: &BomPolicyRules) -> BomCheckResult {
    let total_cost_cents: u64 = record
        .items
        .iter()
        .map(|i| i.unit_cost_cents.saturating_mul(i.quantity))
        .sum();
    let max_lead = record.items.iter().map(|i| i.lead_time_weeks).max().unwrap_or(0);
    let margin_bps: u64 = if record.target_retail_cents > total_cost_cents && record.target_retail_cents > 0 {
        ((record.target_retail_cents - total_cost_cents) * 10_000) / record.target_retail_cents
    } else {
        0
    };

    BomCheckResult {
        within_max_bom_cost: rules.max_bom_cost_cents.map(|cap| total_cost_cents <= cap),
        meets_min_gross_margin: rules.min_gross_margin_bps.map(|min_bps| margin_bps >= min_bps),
        within_max_lead_time: rules.max_lead_time_weeks.map(|max_w| max_lead <= max_w),
        all_parts_rohs_compliant: rules
            .require_all_rohs
            .filter(|&r| r)
            .map(|_| record.items.iter().all(|i| i.rohs_compliant)),
        no_single_source_bottleneck: rules
            .require_second_source
            .filter(|&r| r)
            .map(|_| record.items.iter().all(|i| i.second_source_available)),
    }
}
