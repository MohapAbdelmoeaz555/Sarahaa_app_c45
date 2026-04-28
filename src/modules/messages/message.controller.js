import { Router } from "express";
import { multer_local } from "../../common/middleware/multer.js";
import { validation } from "../../common/middleware/validation.js";
import { getAllMessage, getMessage, sendMessage } from "./message.service.js";
import { getMessageSChema, sendSchema } from "./message.validation.js";
import { multerEnum } from "../../common/Enum/enum.multer.js";
import { authentication } from "../../common/middleware/authentication.js";

const messageRouter=Router({mergeParams:true});

messageRouter.post("/send-message",multer_local({custom_path:"messages",custom_type:multerEnum.image}).array("attachments",3),validation(sendSchema),sendMessage)
messageRouter.get("/get-Message/:_id",authentication,validation(getMessageSChema),getMessage)
messageRouter.get("/",authentication,getAllMessage)






export default messageRouter;