import mongoose from "mongoose";
import { DB_URL } from "../../config/config.service.js";





const check_Connection=async()=>
{
    try {
        await mongoose.connect(DB_URL,{serverSelectionTimeoutMS:5000})
        console.log(`DB connected successfully`);
    } catch (error) {
        console.log(`DB connected failed`,error);
    }
}

export default check_Connection;