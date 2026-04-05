function generateOtp(){
    return Math.floor(100000 + Math.random() * 900000).toString();
}
function getOtpHtml(otp){
    return `
    <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>OTP Verification</title>
  </head>
  <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f4f4;">
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4; padding:20px;">
      <tr>
        <td align="center">
          
          <table width="400" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:10px; padding:30px;">
            
            <!-- Header -->
            <tr>
              <td align="center">
                <h2 style="margin:0; color:#333;">🔐 OTP Verification</h2>
              </td>
            </tr>

            <!-- Message -->
            <tr>
              <td align="center" style="padding:20px 0;">
                <p style="color:#555; font-size:14px;">
                  Use the following OTP to complete your verification.  
                  This OTP is valid for 5 minutes.
                </p>
              </td>
            </tr>

            <!-- OTP Box -->
            <tr>
              <td align="center">
                <div style="
                  display:inline-block;
                  padding:15px 25px;
                  font-size:24px;
                  font-weight:bold;
                  color:#ffffff;
                  background-color:#007bff;
                  border-radius:8px;
                  letter-spacing:5px;
                ">
                  ${otp}
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td align="center" style="padding-top:20px;">
                <p style="color:#999; font-size:12px;">
                  If you didn’t request this, you can safely ignore this email.
                </p>
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `};
  module.exports = {
    generateOtp,
    getOtpHtml
}