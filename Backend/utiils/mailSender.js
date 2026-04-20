const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
    host :process.env.MAIL_HOST,
    auth :{
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    }

})

async function sendMail(email,title,body){
    try {
        const info =await transporter.sendMail({
        from: "StudyNotion by Durgesh Prajapat",
        to: email,
        subject: title,
        html : body,
    })
    console.log(info);  

        
    } catch (error) {
        console.log("Error occured while sending mail: ", error.message);        
    }
    
}

module.exports = sendMail;
