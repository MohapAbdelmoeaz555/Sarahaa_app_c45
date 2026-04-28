



export const validation=(schema)=>
{
    return (req,res,next)=>
    {
        //console.log(Object.keys(schema));
        let error_Result=[]
        for (const key of Object.keys(schema)) {
            const{error}=schema[key].validate(req[key],{abortEarly:false})
            if(error)
            {
                error.details.forEach(element => {
                    error_Result.push({
                        key,
                        path:element.path[0],
                        message:element.message
                    })
                });
            }
        }
        if(error_Result.length>0)
        {
            return res.status(409).json({message:"validation error",error:error_Result})
        }

        next();
    }
}