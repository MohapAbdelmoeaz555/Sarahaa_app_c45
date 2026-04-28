import joi from "joi"
import { Types } from "mongoose"

const customId=(v,h)=>
{
    const value=Types.ObjectId.isValid(v)
    return value ?value:h.message("id is not valid")
}

export const general_rules={
        email:joi.string().email({tlds:{allow:true},minDomainSegments:2,maxDomainSegments:2}),
        password: joi.string().regex(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[a-zA-Z\d]{8,}$/),
        cPassword:joi.string().valid(joi.ref("password")),
        _id:joi.string().length(24).custom((value,helper)=>{
            const isValid=Types.ObjectId.isValid(value)
            return isValid?value:helper.message("invalid id")
        }).hex(),
        file:joi.object({
        fieldname:joi.string().required(),
        originalname:joi.string().required(),
        id:joi.string().custom(customId),
        encoding:joi.string().required(),
        mimetype:joi.string().required(),
        destination:joi.string().required(),
        filename:joi.string().required(),
        path:joi.string().required(),
        size:joi.number().required()
    }).messages({
        'any.required':"file is required"
    })
}