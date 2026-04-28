import joi from "joi"
import { general_rules } from "../../common/utils/generalRules.js"



export const sendSchema=
{
    body:joi.object({
        content:joi.string().required(),
        userId:general_rules._id.required()
    }).required(),
    files:joi.array().items(general_rules.file)
}

export const getMessageSChema={
    params:joi.object({
        _id:general_rules._id.required()
    }).required()
}