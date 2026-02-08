const twilio = require('twilio');

// These should be in your .env
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const twilioWhatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER; // e.g., 'whatsapp:+14155238886'

const isMock = !accountSid || accountSid.includes('mock') || !authToken;

let client;
if (!isMock && accountSid && authToken) {
  client = twilio(accountSid, authToken);
}

const sendSMS = async (to, body) => {
  if (isMock) {
    console.log(`\n[DEMO MODE] 📱 Simulate sending SMS to: ${to}`);
    console.log(`Message: ${body}\n`);
    return { sid: 'mock-sms-sid' };
  }

  if (!client) {
    console.warn('Twilio client not initialized. Skipping SMS.');
    return;
  }
  try {
    const message = await client.messages.create({
      body: body,
      from: twilioPhoneNumber,
      to: to
    });
    console.log(`SMS sent to ${to}: ${message.sid}`);
    return message;
  } catch (error) {
    console.error('Error sending SMS:', error);
    // Don't throw, just log. We don't want to break the SOS flow.
  }
};

const sendWhatsApp = async (to, body) => {
  if (isMock) {
    console.log(`\n[DEMO MODE] 💬 Simulate sending WhatsApp to: ${to}`);
    console.log(`Message: ${body}\n`);
    return { sid: 'mock-whatsapp-sid' };
  }

  if (!client) {
    console.warn('Twilio client not initialized. Skipping WhatsApp.');
    return;
  }
  try {
    const message = await client.messages.create({
      body: body,
      from: twilioWhatsappNumber,
      to: `whatsapp:${to}` // Twilio expects 'whatsapp:+1234567890'
    });
    console.log(`WhatsApp sent to ${to}: ${message.sid}`);
    return message;
  } catch (error) {
    console.error('Error sending WhatsApp:', error);
  }
};

module.exports = {
  sendSMS,
  sendWhatsApp
};
