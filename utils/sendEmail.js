import nodemailer from "nodemailer";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create SES v2 client
// const sesClient = new SESv2Client({
//   region: process.env.AWS_SES_REGION,
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });

const sesClient = new SESv2Client({
  region: process.env.AWS_REGION || "ap-south-1",
});

// Create transporter ONCE (important)
const transporter = nodemailer.createTransport({
  SES: { sesClient, SendEmailCommand },
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `QR'S ONLY <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
      attachments: [
        {
          filename: "main-logo-small.png",
          path: path.join(__dirname, "../assets/main-logo-small.png"),
          cid: "logo",
        },
      ],
    });
  } catch (error) {
    console.error("SES Email Error:", error);
    throw error;
  }
};

export default sendEmail;
