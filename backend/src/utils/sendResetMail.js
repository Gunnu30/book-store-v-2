const nodemailer = require('nodemailer')

async function sendResetMail(toEmail,token) {
    const transporter = nodemailer.createTransport({
        service:'gmail',
        auth:{
            type:'LOGIN',
            user: process.env.EMAIL_USER ,
            pass: process.env.EMAIL_PASS,
        }
    });
    const resetLink = `${process.env.ADMIN_URL}/admin/reset-password?token=${encodeURIComponent(token)}`;

    await transporter.sendMail({

        from: `admin portal <${process.env.EMAIL_USER}>`,
        to:toEmail,
         subject: 'Admin Password Reset',
        html: `
        <p>You requested a password reset.</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>This link will expire in 15 minutes.</p>
        `
    })
}

module.exports = sendResetMail