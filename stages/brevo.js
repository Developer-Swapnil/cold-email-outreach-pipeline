const axios = require('axios');
require('dotenv').config();

// Customize this email copy — Vocallabs specifically judges this!
function buildEmailContent(contact) {
  return {
    subject: `${contact.domain} + AI voice automation — worth 10 mins?`,
    htmlContent: `
      <p>Hi ${contact.name},</p>
      <p>I came across ${contact.domain} and was genuinely impressed by what you're building.</p>
      <p>We help companies like yours automate customer calls and outreach using AI voice agents — 
      most teams see a 60% drop in manual follow-up work within the first month.</p>
      <p>Would a 15-minute call this week make sense to see if there's a fit?</p>
      <p>Best,<br/>Swapnil<br/>swapnil@swapnilsingh.dev</p>
    `
  };
}

async function sendEmails(contacts) {
  let sent = 0;
  let failed = 0;

  // Deduplicate by email before sending
  const unique = [...new Map(contacts.map(c => [c.email, c])).values()];
  console.log(`Sending to ${unique.length} unique contacts...`);

  for (const contact of unique) {
    try {
      const { subject, htmlContent } = buildEmailContent(contact);

      await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: { name: 'Swapnil', email: 'swapnil@swapnilsingh.dev' },
          to: [{ email: contact.email, name: contact.name }],
          subject,
          htmlContent
        },
        {
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`Email sent to ${contact.name} (${contact.email})`);
      sent++;

      // Small delay between sends
      await new Promise(r => setTimeout(r, 500));

    } catch (err) {
      console.error(`Failed to send to ${contact.email}:`, err.message);
      failed++;
    }
  }

  console.log(`\nDone — ${sent} sent, ${failed} failed`);
}

module.exports = { sendEmails };