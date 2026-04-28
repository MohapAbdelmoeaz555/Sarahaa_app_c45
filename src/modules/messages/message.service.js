import { successResponse } from "../../common/utils/response.success.js"
import * as db_service from "../../DB/db.service.js"
import messageModel from "../../models/message.model.js"
import userModel from "../../models/user.model.js"



export const sendMessage=async(req,res,next)=>
{
    const {content,userId}=req.body
    const user=await db_service.findById({
        model:userModel, id:userId
    })
    if(!user )
    {
        throw new Error("user not exist")
    }
    let arr=[]
    if(req.files.length)
    {
        for (const file of req.files) {
            arr.push(file.path)
        }
    }
    const message=await db_service.create({
        model:messageModel,
        data:{
            content,
            userId:user._id,
            attachments:arr
        }
    })
    successResponse({
         res, status:201, message:"done message created", data:message
    })
}



export const getMessage=async(req,res,next)=>
{
    const{_id}=req.params 
    const message=await db_service.findOne({
        model:messageModel,
        filter:{
            _id,
        userId:req.user._id
        }
    })
    if(!message)
    {
        throw new Error("message not exist or not auth");
        
    }
    successResponse({
         res, status:201, message:"finded message ", data:message
    })
}



export const getAllMessage=async(req,res,next)=>
{
    const messages=await db_service.find({
        model:messageModel,
        filter:{
        userId:req.params.userId
        }
    })
    if(!messages)
    {
        throw new Error("messages not exist or not auth");
        
    }
    successResponse({
         res, status:201, message:"finded messages ", data:messages
    })
}