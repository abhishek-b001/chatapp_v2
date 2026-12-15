const { BrevoClient } = require("@getbrevo/brevo");
const dotenv = require("dotenv");

dotenv.config();

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

exports.sendEmail = async ({ toEmail, subject, htmlContent }) => {
  try {
    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject,
      htmlContent,
      sender: {
        name: process.env.SENDER_NAME,
        email: process.env.SENDER_EMAIL,
      },
      to: [{ email: toEmail }],
    });

    console.log("Email sent! Message ID:", result.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email via Brevo:", error);
    throw error;
  }
};
