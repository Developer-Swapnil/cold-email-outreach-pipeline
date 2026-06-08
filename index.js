const { findLookalikeCompanies } = require('./stages/ocean');
const { findDecisionMakersWithEmails } = require('./stages/findDecisionMakers');
const { sendEmails } = require('./stages/brevo');

// Accept domain from command line: node index.js salesforce.com
const SEED_DOMAIN = process.argv[2];

if (!SEED_DOMAIN) {
  console.error('Usage: node index.js <seed-domain>');
  console.error('Example: node index.js salesforce.com');
  process.exit(1);
}

async function main() {
  // ── Stage 1: Ocean.io — find lookalike companies ──────────────────────────
  console.log(`=== Stage 1: Finding lookalike companies for "${SEED_DOMAIN}" via Ocean.io ===\n`);

  const domains = await findLookalikeCompanies(SEED_DOMAIN);

  if (domains.length === 0) {
    console.log('\nNo lookalike companies found. Exiting.');
    return;
  }

  console.log(`\n→ ${domains.length} domains passed to Stage 2\n`);

  // ── Stage 2: Hunter.io — find decision makers + emails ───────────────────
  console.log('=== Stage 2: Finding decision makers via Hunter.io ===\n');

  const contacts = await findDecisionMakersWithEmails(domains);

  if (contacts.length === 0) {
    console.log('\nNo contacts with emails found. Exiting.');
    return;
  }

  console.log(`\n→ ${contacts.length} contacts passed to Stage 3\n`);

  // ── Stage 3: Brevo — send emails ─────────────────────────────────────────
  console.log(`=== Stage 3: Sending emails via Brevo ===\n`);

  await sendEmails(contacts);

  console.log('\n=== Pipeline complete ===');
}

main().catch(console.error);