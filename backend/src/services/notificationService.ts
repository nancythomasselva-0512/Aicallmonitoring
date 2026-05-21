import twilio from 'twilio';

// Initialize Twilio client lazily or with validation to prevent startup crashes
const getTwilioClient = () => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;

  if (!sid || !sid.startsWith('AC') || !token) {
    console.warn('⚠️ Twilio credentials missing or invalid. Notifications will be logged to console only.');
    return null;
  }
  
  try {
    return twilio(sid, token);
  } catch (err) {
    console.error('Failed to initialize Twilio client:', err);
    return null;
  }
};

const client = getTwilioClient();

export const sendEscalationNotifications = async (data: {
  customerNumber: string;
  summary: string;
  priority: string;
  suggestedAction: string;
}) => {
  const message = `
🚨 MEDICAL ESCALATION ALERT
Priority: ${data.priority.toUpperCase()}
Customer: ${data.customerNumber}
Summary: ${data.summary}
Action: ${data.suggestedAction}
  `.trim();

  if (!client) {
    console.log('📝 Notification Log (Mock):', message);
    return;
  }

  try {
    // 1. Send SMS
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: process.env.ADMIN_PHONE_NUMBER || '+1234567890'
    });

    console.log(`Notifications sent for escalation: ${data.customerNumber}`);
  } catch (error) {
    console.error('Failed to send notifications:', error);
  }
};
