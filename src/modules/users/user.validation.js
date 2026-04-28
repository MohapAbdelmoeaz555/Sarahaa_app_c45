import joi from "joi"
import { GenderEnum } from "../../common/Enum/user.enum.js"
import { general_rules } from "../../common/utils/generalRules.js"


export const signupSchema={
    body:joi.object({

        userName:joi.string().required().trim().min(5),
        email:general_rules.email.required(),
        password:general_rules.password.required(),
        cPassword:general_rules.cPassword.required(),
        gender:joi.string().valid(GenderEnum.male,GenderEnum.female).required(),
        phone:joi.string().required(),
        age:joi.number().min(18).max(60).integer().required()
    }).required(),

    //file:general_rules.file.required(),

    //files:joi.array().max(2).items(general_rules.file.required()).required();
    

    /*files:joi.object({
        attachment:joi.array().max(1).items(general_rules.file.required()).required(),
        attachments:joi.array().max(3).items(general_rules.file.required()).required()
    })*/ 
}

export const signinSchema={
    body:joi.object({

        email:general_rules.email.required(),
        password:general_rules.password.required(),
    }).required()
}
export const shareProfileSchema={
    params:joi.object({
        _id:general_rules._id.required()
    }).required()
}


export const updateProfileSchema={
    body:joi.object({
        firstName:joi.string().trim().min(5),
        lastName:joi.string().trim().min(5),
        phone:joi.string(),
        gender:joi.string().valid(...Object.values(GenderEnum))
    }).required()
}

export const updatePasswordSchema={
    body:joi.object({
        newPassword:general_rules.password.required(),
        cPassword:joi.string().valid(joi.ref("newPassword")).required(),
        oldPassword:general_rules.password.required()
    }).required()
}

export const confirmedSchema=()=>
{
    body:joi.object({
        email:general_rules.email.required(),
        code:joi.string().length(6).required()
    }).required()
}


export const resendOtpSchema=()=>{
    body:joi.object({
        email:joi.general_rules.email.required()
    }).required()
}
export const resetPasswordSchema=()=>{
    body:joi.object({
        email:joi.general_rules.email.required(),
        password:general_rules.password.required(),
        code:joi.string().length(6).required()

    }).required()
}