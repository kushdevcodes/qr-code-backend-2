export const otpTemplate = (otp) => `
  <div style="font-family: Arial, sans-serif; background:#f7f7f7; padding: 40px;">
    <div style="max-width: 500px; margin: auto; background: #fff; border-radius: 12px; padding: 30px; 
                box-shadow: 0 4px 12px rgba(0,0,0,0.08);">

      <div style="text-align: center;">
        <img src="cid:logo" alt="QRS Only Logo" style="width: 60px; margin-bottom: 10px;" />
        <h2 style="color:#073025; margin-bottom: 0;">QRS Only</h2>
      </div>

      <h3 style="color:#073025; text-align:center; margin-top: 30px;">
        Your Verification Code
      </h3>

      <p style="font-size: 15px; color:#333; text-align:center;">
        Use the following one-time password to verify your email:
      </p>

      <div style="text-align:center; margin: 20px 0;">
        <div style="
          font-size: 32px;
          font-weight: bold;
          color: #073025;
          letter-spacing: 5px;
          background: #e6fff5;
          padding: 15px 20px;
          border-radius: 10px;
          display: inline-block;">
          ${otp}
        </div>
      </div>

      <p style="font-size: 14px; color:#666; text-align:center;">
        This OTP is valid for <strong>10 minutes</strong>.
      </p>

      <hr style="margin-top: 30px; border: none; border-top: 1px solid #ddd;" />

      <p style="font-size: 13px; color:#999; text-align:center;">
        If you didn't request this, please ignore this email.
      </p>
    </div>
  </div>
`;
