
import mongoose from "mongoose";


const messageSchema=new mongoose.Schema({
    content:{
        type:String,
        required:true,
        minLengthL:1
    },
    attachments:[String],
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true,
    }
},{
    timestamps:true,
    strictQuery:true
})


const messageModel=mongoose.models.message|| mongoose.model("message",messageSchema)
export default messageModel