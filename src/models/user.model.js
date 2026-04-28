import mongoose from "mongoose";
import { GenderEnum, providerEnum, roleEnum } from "../common/Enum/user.enum.js";




const userSchema=new mongoose.Schema({
    firstName:{
        type:String,
        required:true,
        minLength:[3,"firstName must be greater than 3 char"],
        maxLength:[10,"firstName must be less than 10 char"],
        trim:true
    },
    lastName:{
        type:String,
        required:true,
        minLength:[3,"lastName must be greater than 3 char"],
        maxLength:[10,"lastName must be less than 10 char"],
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true
    },
    password:{
        type:String,
        required:function()
        {
            return this.provider==providerEnum.google?false:true
        },
        trim:true
    },
    age:{
        type:Number,
        required:true,
        min:[18,'age must be greater or equal than 18'],
        max:[60,'age must be less or equal than 60']
    },
    gender:{
        type:String,
        enum:Object.values(GenderEnum),
        default:GenderEnum.male
    },
    phone:{
        type:String
    },
    provider:{
        type:String,
        enum:Object.values(providerEnum),
        default:providerEnum.system
    },
    role:{
        type:String,
        enum:Object.values(roleEnum),
        default:roleEnum.user
    },
    profilePicture:{
        secure_url:{
            type:String,
        },public_id:{
            type:String,
        }
    },
    coverPicture:[{secure_url:{
            type:String,
            //required:true
        },public_id:{
            type:String,
           // required:true
        }}],
    changeCredential:{type:Date},    
    confirmed:Boolean
},{
    timestamps:true,
    strictQuery:true,
    toJSON:{
        virtuals:true
    }
})

userSchema.virtual("userName").get(function()
{
    return this.firstName+" "+this.lastName; 
}).set(function(v)
{
    this.firstName=v.split(" ")[0];
    this.lastName=v.split(" ")[1];
})


const userModel=mongoose.models.user || mongoose.model("user",userSchema)

export default userModel;