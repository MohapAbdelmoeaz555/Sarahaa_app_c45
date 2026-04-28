

export const successResponse=({res,status,message="done",data=undefined})=>
{
    return res.status(status).json({message,data})
}