import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass
      }
    });
  }
  return transporter;
}

export async function sendTestEmail(toEmail, subject, body) {
  try {
    const transport = getTransporter();

    await transport.verify();

    const info = await transport.sendMail({
      from: `"FounderReach Test" <${config.smtp.user}>`,
      to: toEmail,
      subject: `[TEST] ${subject}`,
      text: body,
      html: body.replace(/\n/g, '<br>')
    });

    return {
      success: true,
      message: 'Test email sent successfully',
      messageId: info.messageId
    };
  } catch (error) {
    console.error('Email send error:', error);
    return {
      success: false,
      message: `Failed to send test email: ${error.message}`,
      error: error.message
    };
  }
}

export async function verifyEmailConfig() {
  try {
    const transport = getTransporter();
    await transport.verify();
    return { success: true, message: 'SMTP configuration is valid' };
  } catch (error) {
    return { success: false, message: `SMTP configuration error: ${error.message}` };
  }
}