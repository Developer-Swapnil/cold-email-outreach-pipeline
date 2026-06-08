const axios = require('axios');
require('dotenv').config();

const HUNTER_API_KEY = process.env.HUNTER_API_KEY;

// Step 1: Domain Search — find emails at a domain
async function searchPersons(domain) {
  try {
    const response = await axios.get('https://api.hunter.io/v2/domain-search', {
      params: {
        domain,
        api_key: HUNTER_API_KEY,
        limit: 10,
        type: 'personal'
      }
    });

    const emails = response.data?.data?.emails || [];

    // Filter for senior seniority levels
    const seniorTitles = [
      'founder', 'owner', 'ceo', 'cto', 'coo', 'cfo', 'chief',
      'vice president', 'vp', 'director', 'head of', 'president'
    ];

    const seniorPeople = emails.filter(e => {
      const position = (e.position || '').toLowerCase();
      return seniorTitles.some(t => position.includes(t));
    });

    console.log(`  ${domain} → ${seniorPeople.length} senior people found (from ${emails.length} total)`);
    return seniorPeople;

  } catch (err) {
    console.error(`  Domain search error for ${domain}: ${err.response?.status} — ${JSON.stringify(err.response?.data)}`);
    return [];
  }
}

// Step 2: Email Finder — find a verified email by name + domain
async function findEmail(firstName, lastName, domain) {
  try {
    const response = await axios.get('https://api.hunter.io/v2/email-finder', {
      params: {
        domain,
        first_name: firstName,
        last_name: lastName,
        api_key: HUNTER_API_KEY
      }
    });

    const data = response.data?.data;
    if (!data?.email) return null;

    // Only return if confidence is acceptable
    if (data.score < 50) {
      console.log(`  Low confidence (${data.score}) for ${firstName} ${lastName} — skipping`);
      return null;
    }

    return data.email;

  } catch (err) {
    if (err.response?.status === 404 || err.response?.data?.errors) {
      console.log(`  No email found for ${firstName} ${lastName} @ ${domain}`);
      return null;
    }
    if (err.response?.status === 429) {
      console.log('  Rate limit hit — waiting 15 seconds...');
      await new Promise(r => setTimeout(r, 15000));
      return null;
    }
    console.error(`  Email finder error: ${err.response?.status} — ${JSON.stringify(err.response?.data)}`);
    return null;
  }
}

// Step 3: Email Verifier — verify an email address
async function verifyEmail(email) {
  try {
    const response = await axios.get('https://api.hunter.io/v2/email-verifier', {
      params: {
        email,
        api_key: HUNTER_API_KEY
      }
    });

    const result = response.data?.data;
    const status = result?.status; // "valid", "invalid", "accept_all", "unknown"

    if (status === 'invalid') {
      console.log(`  Email invalid: ${email}`);
      return false;
    }

    return true; // valid, accept_all, or unknown are acceptable

  } catch (err) {
    console.error(`  Verify error for ${email}: ${err.response?.status}`);
    return true; // don't discard on error
  }
}

async function findDecisionMakersWithEmails(domains) {
  const allContacts = [];
  const seenEmails = new Set();

  for (const domain of domains) {
    console.log(`\nProcessing: ${domain}`);

    // Step 1: Get senior people from domain search
    const persons = await searchPersons(domain);
    await new Promise(r => setTimeout(r, 2000));

    if (persons.length === 0) {
      console.log(`  No senior contacts found, skipping.`);
      continue;
    }

    // Only take top 2 per domain to conserve credits
    const top2 = persons.slice(0, 2);

    for (const person of top2) {
      const firstName = person.first_name || '';
      const lastName = person.last_name || '';
      const name = `${firstName} ${lastName}`.trim() || 'Contact';
      const title = person.position || 'Decision Maker';
      const linkedin = person.linkedin || '';

      let email = person.value; // email from domain search

      // If no email from domain search, try email finder
      if (!email && firstName && lastName) {
        console.log(`  Finding email for: ${name} (${title})...`);
        email = await findEmail(firstName, lastName, domain);
        await new Promise(r => setTimeout(r, 2000));
      }

      if (!email) {
        console.log(`  No email found for ${name} — skipping`);
        continue;
      }

      if (seenEmails.has(email)) {
        console.log(`  Skipping ${name} — duplicate email`);
        continue;
      }

      // Optional: verify email
      console.log(`  Verifying: ${email}...`);
      const isValid = await verifyEmail(email);
      await new Promise(r => setTimeout(r, 1500));

      if (!isValid) continue;

      seenEmails.add(email);
      allContacts.push({
        name,
        title,
        email,
        linkedin,
        domain
      });

      console.log(`  ✓ ${name} (${title}) — ${email}`);
    }
  }

  console.log(`\nTotal contacts with emails: ${allContacts.length}`);
  return allContacts;
}

module.exports = { findDecisionMakersWithEmails };