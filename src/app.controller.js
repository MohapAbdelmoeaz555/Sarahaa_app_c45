import express from "express";
import dotenv from"dotenv"
import {resolve} from"node:path"
dotenv.config({path:resolve("config/.env.development")});
import check_Connection from "./DB/DB.connection.js";
import userRouter from "./modules/users/user.controller.js";
import cors from"cors"
import { CORSs_LIST, PORT } from "../config/config.service.js";
import { redis_client, redis_connection } from "./DB/redis/redis.connection.js";
import messageRouter from "./modules/messages/message.controller.js";
import helmet from "helmet"
import {rateLimit} from "express-rate-limit"
const port=PORT;
const app=express();

const bootStrap=async()=>
{
    const limiter=rateLimit({
        windowMs:60*30*1000,
        limit:3,
        message:"number of request less than equal 3"
    })
    
    const corsOperations={
        origin:function(origin,callback)
        {
            if ([...CORSs_LIST,undefined].includes(origin))
            {
                callback(null,true)
            }
            else{
                callback(new Error("not allow by cors"))
            }
        }
    }
    app.use(cors(corsOperations));
    app.use(express.json());
    app.use(helmet({}))
    app.use(limiter)
    app.use("/uploads",express.static("uploads"))
    check_Connection();
    redis_connection();

    
    
    app.get("/",(req,res,next)=>
    {
        res.status(201).json({message:"welcome Sarahaa App❤️❤️"})
    })

    app.use("/users",userRouter)
    app.use("/messages",messageRouter)










    app.use("{/*demo}",(req,res,next)=>
    {
        throw new Error("Invalid routing 😊");
        
    })
    app.use((error,req,res,next)=>
    {
        res.status(409).json({message:error.message,stack:error.stack})
    })
    app.listen(port,()=>
    {
        console.log(`server is running on port ${port}`);
    })
}

export default bootStrap;