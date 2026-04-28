import nodemailer from "nodemailer"
import { EMAIL, PASSWORD } from "../../../config/config.service.js"


const transport=nodemailer.createTransport({
        service:"gmail",
        auth:{
            user:EMAIL,
            pass:PASSWORD
        }
    })

export const sendEmail=async({to,subject,html,attachments}={})=>
{
    
    const info=await transport.sendMail({
        from :`my mohap ${EMAIL}`,
        to :to ,
        subject:subject,
        html:html,
        attachments:attachments || []
    })
    console.log(`message`,info.messageId);
    return info.accepted.length>0 ?true :false
}


export const generateOtp=()=>
{
    return Math.floor(Math.random() * 900000) + 100000
}