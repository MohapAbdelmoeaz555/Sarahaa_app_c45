
import { providerEnum } from "../../common/Enum/user.enum.js";
import { decrypt, encrypt } from "../../common/security/encrypt.security.js";
import { compares, Hash } from "../../common/security/hash.security.js";
import { GenerateToken, verifyToken } from "../../common/security/token.service.js";
import { successResponse } from "../../common/utils/response.success.js";
import * as db_service from "../../DB/db.service.js";
import userModel from "../../models/user.model.js";
import jwt from"jsonwebtoken";
import {v4 as uuidv4} from "uuid"
import { OAuth2Client } from "google-auth-library";
import { PREFIX, REFRESH_SECRET_KEY, SALT_ROUND, SECRET_KEY } from "../../../config/config.service.js"
import cloudinary from "../../common/utils/cloudinary.js";
import {randomUUID} from "crypto"
import revokeTokenModel from "../../models/revokeToken.model.js";
import { deleteKey, get_key, getValue,otp_key, Keys, revoked_key, setValue, ttl, max_otp_key, block_otp_key, incr } from "../../DB/redis/redis.service.js";
import { generateOtp, sendEmail } from "../../common/email/send.email.js";
import { eventEmitter } from "../../common/email/email.events.js";
import { otpTemplate } from "../../common/email/email.templete.js";
import { emailEnum } from "../../common/Enum/email.enum.js";


const sendEmailOtp=async({email,subject }={})=>
{
     const isBlocked=await ttl({key:block_otp_key({email})})
    if(isBlocked>0)
    {
        throw new Error(`you are blocked,please try again after ${isBlocked} seconds`);
    }

    const otp_ttl=await ttl({key:otp_key({email,subject })})
    if(otp_ttl>0)
    {
        throw new Error(`you can resend otp after ${otp_ttl} seconds`);
    }

    const maxOtp=await getValue({key:max_otp_key({email})})
    if(maxOtp >=3)
    {
        await setValue({ key:block_otp_key({email}), value:1, ttl:60 })
        throw new Error("you have exceeded the maximum of tries");
    }

    

    const otp=generateOtp();
    eventEmitter.emit(emailEnum.confirmEmail,async()=>
    {
            await sendEmail({
        to:email,
         subject:"welcome to sarahaa app",
          html:otpTemplate({
            otp,
            expiration: 2
        })
    })
    await setValue({ key:otp_key({email,subject }), value:Hash({plainText:`${otp}`}), ttl:60*2})
    await incr(max_otp_key({email}))
    })
}



export const Signup=async(req,res,next)=>
{
    const {userName,email,password,cPassword,age,gender,phone}=req.body
    
    //console.log(req.file,"after")
    
    /*let arr_paths=[]
    for (const file of req.files.attachments) {
        arr_paths.push(file.path)
    }*/
    
    /*const {secure_url,public_id}=await cloudinary.uploader.upload(req.file.path,{

            folder:"sarahaa_app/users",
            use_filename:true,
            unique_filename:true
     })*/
    let secure_url = null;
    let public_id = null;
   
  if (req.file) {
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "users"
        });

        secure_url = result.secure_url;
        public_id = result.public_id;
    }
    if(password!==cPassword)
    {
        throw new Error("invalid password");
    }
    if(await db_service.findOne({model:userModel,filter:{email:email}}))
    {
        throw new Error("email already exist")
    }
        const user=await db_service.create({model:userModel,data:{
            userName,
            email,
            password:Hash({plainText:password,salt_round:SALT_ROUND}),
            age,
            gender,
            phone:encrypt(phone),
            profilePicture:{secure_url,public_id},
            //coverPicture:arr_paths
        }})


        const otp=generateOtp();
    eventEmitter.emit(emailEnum.confirmEmail,async()=>
    {
                await sendEmail({
            to:email,
            subject:"welcome to sarahaa app",
            html:otpTemplate({
            otp,
            expiration: 2
        })
    })
    await setValue({ key:otp_key({email,subject :emailEnum.confirmEmail}), value:Hash({plainText:`${otp}`}), ttl:60*2})
    await setValue({ key:max_otp_key({email}), value:1, ttl:30 })

    })

        successResponse({res,status:201,data:user})
    
}


export const confirmEmail=async(req,res,next)=>
{
    const {email,code}=req.body;
    const otpExist=await getValue({key:otp_key({email,subject:emailEnum.confirmEmail})})
    if(!otpExist)
    {
        throw new Error("code expired");
    }
    const match=compares({plainText:code,cipherText:otpExist})
    if(!match)
    {
        throw new Error("invalid code");
    }
    const user=await db_service.findOneAndUpdate({
        model:userModel,
        filter:{email,confirmed:{$exists:false},provider:providerEnum.system},
        update:{confirmed:true}
    })
    if(!user)
    {
        throw new Error("user not exist");
    }
    await deleteKey(otp_key({email,subject:emailEnum.confirmEmail}))
    successResponse({res,status:201,message:"email confirmed successfully"});
}


export const resendOtp=async(req,res,next)=>
{
    const {email}=req.body
    const user=await db_service.findOne({
        model:userModel,
         filter:{email,confirmed:{$exists:false},provider:providerEnum.system}
    })
    if(!user)
    {
        throw new Error("user not exits");
    }

    await sendEmailOtp({email,subject :emailEnum.confirmEmail})
    successResponse({res,status:201,message:"email confirmed successfully"});
}


export const Signin=async(req,res,next)=>
{
    const {email,password}=req.body
    const user=await db_service.findOne({
        model:userModel,
        filter:{email:email,provider:providerEnum.system,
            confirmed:{$exists:true}
        }})
    if(!user)
    {
        throw new Error("user not exist")
    }
    else
    {
        const match=compares({plainText:password,cipherText:user.password})
        if(!match)
        {
            throw new Error("invalid password")
        }

        const jwtid=randomUUID();
        const access_token=GenerateToken({payload:{id:user._id,email:user.email},
            secret_key:SECRET_KEY,
            options:{
                expiresIn:60*60,
                jwtid
            }
        })
        const refresh_token=GenerateToken({payload:{id:user._id,email:user.email}, secret_key:REFRESH_SECRET_KEY, options:{
            expiresIn:"1y",
            jwtid
        }})
        successResponse({res,status:201,data:{access_token,refresh_token}})
    }
}


export const getProfile=async(req,res,next)=>
{
    const key=`profile::${req.user._id}`
    const userExist=await getValue({key})
    if(userExist)
    {
        return successResponse({res,status:201,message:"user finded",data:userExist});
    }
    await setValue({
        key, value:req.user, ttl:60
    })
    successResponse({res,status:201,message:"user finded",data:req.user});
}



export const SignupGmail=async(req,res,next)=>
{
    const {idToken}=req.body
    const client=new OAuth2Client();
    const ticket=await client.verifyIdToken({
        idToken,
        audience:"39192974333-8bbiqoq6g08c64m2gn019h3rdijgt4qq.apps.googleusercontent.com"
    })
    const payload=ticket.getPayload();
    const{email,email_verified,name,picture}=payload

    let user=await db_service.findOne({model:userModel,filter:{email:email}})
    if(!user)
    {
        user=await db_service.create({model:userModel,data:{
            email,
            confirmed:email_verified,
            userName:name,
            profilePicture:picture,
            provider:providerEnum.google
        }})
    }
    if(user.provider==providerEnum.system)
    {
        throw new Error("please login on system only");
    }


    const access_token=GenerateToken({payload:{id:user._id,email:user.email},secret_key:"ahmed",options:{
        expiresIn:"1day"
    }})
    successResponse({res,status:201,message:"success signin",data:{access_token}})
}

export const refresh_token=async(req,res,next)=>
{
    const {authorization}=req.headers
    if(!authorization)
    {
        throw new Error("token is required");
    }

    const[prefix,token]=authorization.split(" ")
    if(prefix!==PREFIX)
    {
        throw new Error("invalid token prefix");
    }
    const decoded=verifyToken({token,secret_key:REFRESH_SECRET_KEY})
    if(!decoded || !decoded?.id)
    {
        throw new Error("invalid token");
    }

    const user=await db_service.findOne({
        model:userModel,
        filter:{_id:decoded.id},
        select:"-password"
    })
    if(!user)
    {
        throw new Error("user not found");
    }
       const revokeToken=await db_service.findOne({model:revokeTokenModel,filter:{tokenId:decoded.jti}})
    if(revokeToken)
    {
        throw new Error("inValid token revoked");
    }
    const access_token=GenerateToken({payload:{id:user._id,email:user.email},
            secret_key:SECRET_KEY,
            options:{
                expiresIn:60*5
            }
        })
    successResponse({res,status:201,data:access_token})
}

export const shareProfile=async(req,res,next)=>
{
    const {_id}=req.params
    const user=await db_service.findOne({model:userModel, filter:{_id},select:"-password"})
    if(!user)
    {
        throw new Error("user not exit");
    }
    user.phone=decrypt(user.phone)
    successResponse({res,status:201,message:"user find",data:user});
}

export const updateProfile=async(req,res,next)=>
{
    let {firstName,lastName,gender,phone}=req.body
    if(phone){
        phone=encrypt(phone)
    }
    const user=await db_service.findOneAndUpdate({
        model:userModel,
         filter:{_id:req.user._id}, update:{firstName,lastName,gender,phone}
    })
    if(!user)
    {
        throw new Error("user not exist");
    }
    await deleteKey(`profile::${req.user._id}`)
    successResponse({res,status:201,message:"user updated",data:user});
}

export const updatePassword=async(req,res,next)=>
{
    const{oldPassword,newPassword}=req.body
    if(!compares({plainText:oldPassword, cipherText:req.user.password }))
    {
        throw new Error("invalid password");
    }
    const hash=Hash({plainText:newPassword})
    req.user.password=hash
    req.user.changeCredential=new Date();
    await req.user.save()
    successResponse({res,status:201,message:"password updated"});
}

export const logout=async(req,res,next)=>
{
    const {flag}=req.query
    if(flag==="all")
    {
        req.user.changeCredential=new Date();
        await req.user.save();
        await deleteKey(await Keys(get_key({userId:req.user._id})))
    }
    else
    {
        const ttl = req.decoded.exp - Math.floor(Date.now() / 1000);
        if(ttl>0)
        {
        await setValue({
            key:revoked_key({userId:req.user._id, jti:req.decoded.jti}),
            value:`${req.decoded.jti}`,
            ttl
        })
    }
        /*await db_service.create({model:revokeTokenModel, data:{
            tokenId:req.decoded.jti,
            userId:req.user._id,
            expireAt:new Date(req.decoded.exp*1000)
        }})*/

    }
    successResponse({res,status:201,message:"logout successfully"});
}

export const forgetPassword=async(req,res,next)=>
{
    const {email}=req.body;

    const user=await db_service.findOne({
        model:userModel,
        filter:{email,
            provider:providerEnum.system,
            confirmed:{$exists:true}
        }
    })
    if(!user)
    {
        throw new Error("user not exist");
    }
    await sendEmailOtp({email,subject :emailEnum.forgetPassword})
    successResponse({res,status:201,message:"password updated"});
}

export const resetPassword=async(req,res,next)=>
{
    const {email,code,password}=req.body;
    const optValue=await getValue({key:otp_key({email,subject:emailEnum.forgetPassword})})
    if(!optValue)
    {
        throw new Error("otp expired");
    }
    if(!compares({ plainText:code, cipherText:optValue}))
    {
        throw new Error("invalid otp");
    }
    const user=await db_service.findOneAndUpdate({model:userModel,
        filter:{email,provider:providerEnum.system,
            confirmed:{$exists:true}
        },
        update:{
            password:await Hash({plainText:password}),
            changeCredential:new Date()
        }
    })
    if(!user)
    {
        throw new Error("user not exist");
    }
    await deleteKey(otp_key({email,subject:emailEnum.forgetPassword}))
    successResponse({res,status:201,message:"password updated"});

}


