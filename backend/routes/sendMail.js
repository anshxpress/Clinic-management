const nodemailer = require("nodemailer");
require("dotenv").config();

const sendEmail = async (email, subject, htmlContent) => {
        try {
                // if (process.env.NODE_ENV !== "production") {
                //   console.log("Email skipped (not in production mode)");
                //   console.log(email,subject,htmlContent);
                //   return;
                // }

                const transporter = nodemailer.createTransport({
                        host: "smtp.gmail.com",
                        port: 587,
                        secure: false,
                        auth: {
                                user: process.env.EMAIL_USER,
                                pass: process.env.EMAIL_PASS,
                        },
                });

                const mailOptions = {
                        from: {
                                name: "dramardeep",
                                address: process.env.EMAIL_USER,
                        },
                        to: email,
                        subject: subject,
                        html: htmlContent,
                };

                const info = await transporter.sendMail(mailOptions);
                console.log("Email sent successfully:", info.messageId);
                return info;
        } catch (error) {
                console.error("Error sending email:", error.message);
                throw error;
        }
};

module.exports = sendEmail;