const nodemailer = require('nodemailer');

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

const isMock = !emailUser || emailUser.includes('mock') || !emailPass || emailPass === 'mock_pass';

let transporter;

if (!isMock && emailUser && emailPass) {
  transporter = nodemailer.createTransport({
    service: 'gmail', // or any other service
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

const sendEmail = async (to, subject, text, html) => {
  if (isMock) {
    console.log(`\n[DEMO MODE] 📧 Simulate sending Email to: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Content: ${text}\n`);
    return { messageId: 'mock-email-id' };
  }

  if (!transporter) {
    console.warn('Nodemailer transporter not initialized. Skipping email.');
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `"SafeHer Alert" <${emailUser}>`,
      to: to,
      subject: subject,
      text: text,
      html: html,
    });
    console.log(`Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

module.exports = {
  sendEmail,
};
