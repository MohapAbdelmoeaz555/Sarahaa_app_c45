import { Router } from "express";
import { confirmEmail, forgetPassword, getProfile, logout, refresh_token, resendOtp, resetPassword, shareProfile, Signin, Signup, SignupGmail, updatePassword, updateProfile } from "./user.service.js";
import { authentication, authentication_pass } from "../../common/middleware/authentication.js";
import { authorization } from "../../common/middleware/authorization.js";
import { roleEnum } from "../../common/Enum/user.enum.js";
import { validation } from "../../common/middleware/validation.js";
import { confirmedSchema, resendOtpSchema, resetPasswordSchema, shareProfileSchema, signinSchema, signupSchema, updatePasswordSchema, updateProfileSchema } from "./user.validation.js";
import { multer_local,multer_host } from "../../common/middleware/multer.js";
import { multerEnum } from "../../common/Enum/enum.multer.js";
import messageRouter from "../messages/message.controller.js";



const userRouter=Router({caseSensitive:true,strict:true});


userRouter.use("/:userId/get-Messages",messageRouter)


userRouter.post("/signup",multer_host(multerEnum.image).single("attachment"),validation(signupSchema),Signup)
userRouter.post("/signup/gmail",SignupGmail)
userRouter.post("/signin",validation(signinSchema),Signin)
userRouter.get("/profile",authentication,authorization([roleEnum.user]),getProfile)

userRouter.post("/confirmed-email",validation(confirmedSchema),confirmEmail)
userRouter.post("/resend-otp",resendOtp)

userRouter.patch("/forget-password",validation(resendOtpSchema),forgetPassword)
userRouter.patch("/reset-password",validation(resetPasswordSchema),resetPassword)


userRouter.get("/refresh_token",refresh_token)
userRouter.get("/share-profile/:_id",validation(shareProfileSchema),shareProfile)
userRouter.patch("/update-profile",authentication,validation(updateProfileSchema),updateProfile)
userRouter.patch("/update-password",authentication_pass,validation(updatePasswordSchema),updatePassword)
userRouter.post("/logout",authentication,logout)







export default userRouter;