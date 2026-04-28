import { verifyToken } from "../security/token.service.js";
import * as db_service from "../../DB/db.service.js";
import userModel from "../../models/user.model.js";
import { PREFIX, SECRET_KEY } from "../../../config/config.service.js";
//import revokeTokenModel from "../../models/revokeToken.model.js";
import { getValue, revoked_key } from "../../DB/redis/redis.service.js";


export const authentication=async(req,res,next)=>
{
    const {authorization}=req.headers;

    if(!authorization)
    {
        throw new Error("token is required");
    }

    const[prefix,token]=authorization.split(" ")
    if(prefix!==PREFIX)
    {
        throw new Error("invalid token prefix");
    }
    const decoded=verifyToken({token,secret_key:SECRET_KEY})
    if(!decoded || !decoded?.id)
    {
        throw new Error("invalid token payload");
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
    if(user?.changeCredential?.getTime()>decoded.iat*1000)
    {
        throw new Error("invalid token");
    }

   const revokeToken=await getValue({key:revoked_key({ userId:user._id, jti:decoded.jti })})
    if(revokeToken)
    {
        throw new Error("inValid token revoked");
    }
    req.user=user;
    req.decoded=decoded
    next();
}

export const authentication_pass=async(req,res,next)=>
{
    const {authorization}=req.headers;

    if(!authorization)
    {
        throw new Error("token is required");
    }

    const[prefix,token]=authorization.split(" ")
    if(prefix!==PREFIX)
    {
        throw new Error("invalid token prefix");
    }
    const decoded=verifyToken({token,secret_key:SECRET_KEY})
    if(!decoded || !decoded?.id)
    {
        throw new Error("invalid token");
    }

    const user=await db_service.findOne({
        model:userModel,
        filter:{_id:decoded.id},
        select:""
    })
    if(!user)
    {
        throw new Error("user not found");
    }
    if(user?.changeCredential?.getTime()>decoded.iat*1000)
    {
        throw new Error("invalid token");
    }
    req.user=user;
    req.decoded=decoded;
    next();
}