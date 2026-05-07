import 'dotenv/config';
// import dotenv from 'dotenv';
// dotenv.config();
import express from 'express';
import serverless from 'serverless-http';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import qrCodeRoutes from './routes/qrCodeRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import userRoutes from './routes/userRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import subscriptonRoutes from './routes/subscriptionRoutes.js';
import usageRoutes from './routes/usageRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import cors from 'cors';
import { razorpayWebhook } from './controllers/paymentController.js';


const app = express();
const port = 3010;

app.use('/api/payment/webhook',
  express.raw({ type: '*/*' }),
  razorpayWebhook
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

await connectDB();

app.get('/', (req, res) => {
  res.status(201).json({ msg: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/qrcodes', qrCodeRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/user', userRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/subscription', subscriptonRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/scan', scanRoutes);

// app.listen(port, '0.0.0.0', () => {
//   console.log(`App listening at http://localhost:${port}`);
// });

export const handler = serverless(app);