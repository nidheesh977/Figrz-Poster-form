export async function sendNotificationEmails(env, submission) {
  const fromEmail = "Figrzz Web Form <onboarding@resend.dev>";
  const toEmail = env.NOTIFICATION_EMAIL || "info@figrzz.com";
  const subject = `New Poster Calendar Booking: ${submission.businessName}`;

  // Format events list for email body
  let eventsText = "";
  if (submission.selectedEvents) {
    const selectedEventsObj = typeof submission.selectedEvents === 'string'
      ? JSON.parse(submission.selectedEvents)
      : submission.selectedEvents;

    for (const [category, events] of Object.entries(selectedEventsObj)) {
      if (events && events.length > 0) {
        eventsText += `\n- ${category}:\n  * ${events.join('\n  * ')}\n`;
      }
    }
  }

  const logoPath = submission.logoUrl ? `${submission.logoUrl}` : "No Logo Uploaded";

  const emailText = `
    A new Poster Calendar booking has been submitted.

    Business Details:
    ----------------
    Business Name: ${submission.businessName}
    Owner/Contact: ${submission.ownerName}
    WhatsApp: ${submission.whatsappNumber}
    Location: ${submission.businessLocation}
    Category: ${submission.businessCategory}
    Logo Path: ${logoPath}

    Package Details:
    ----------------
    Package: ${submission.selectedPackage}
    Total Events: ${submission.totalEventsSelected}
    
    Selected Events:
    ----------------
    ${eventsText || 'No events selected'}
  `;

  // 1. If RESEND_API_KEY is configured, send the actual email using Resend
  if (env.RESEND_API_KEY) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromEmail,
          to: toEmail,
          subject: subject,
          text: emailText
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error(`Resend API Error: ${errText}`);
      } else {
        console.log(`Notification email successfully sent via Resend to ${toEmail}`);
      }
    } catch (err) {
      console.error(`Failed to send email via Resend: ${err.message}`);
    }
    return;
  }

  // 2. Fallback to Simulated Email Logging
  console.log('--- SIMULATED EMAIL DISPATCH ---');
  console.log(`To: ${toEmail}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body:\n${emailText}`);
  console.log('--------------------------------');
}
