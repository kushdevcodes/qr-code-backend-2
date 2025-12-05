import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sendEmail = async (to, subject, html) => {
  // try {
  //   const transporter = nodemailer.createTransport({
  //     service: 'Gmail',
  //     auth: {
  //       user: process.env.EMAIL_USER,
  //       pass: process.env.EMAIL_PASS
  //     }
  //   });

  //   await transporter.sendMail({
  //     from: process.env.EMAIL_USER,
  //     to,
  //     subject,
  //     text,
  //   });
  // } catch (error) {
  //   console.error('Error sending email:', error);
  //   throw error;
  // }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: `QR'S ONLY <no-reply@qrsonly.com>`,
      to,
      subject,
      html,
      attachments: [
        {
          filename: "main-logo-small.png",
          path: path.join(__dirname, "../assets/main-logo-small.png"),
          cid: "logo"     // same as used in <img src="cid:logo">
        }
      ]

    });
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

export default sendEmail;