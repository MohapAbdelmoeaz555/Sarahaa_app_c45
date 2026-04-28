import { redis_client } from "./redis.connection.js";


export const revoked_key=({userId,jti}={})=>
{
    return `revoke_token::${userId}::${jti}`
}

export const get_key=({userId}={})=>
{
    `revoke_token::${req.user.id}`
}

export const otp_key=({email,subject})=>
{
    return `otp::${email}::${subject}`
}
export const max_otp_key=({email})=>
{
    return `otp::${email}::max_tries`
}
export const block_otp_key=({email})=>
{
    return `otp::${email}::block`
}


export const setValue=async({key,value,ttl}={})=>
{
    try {
        const data= typeof value==="string"?value:JSON.stringify(value)

        return ttl? await redis_client.set(key,data,{EX:ttl}): await redis_client.set(key,data)
    } catch (error) {
        console.log(`fail to set Operation`,error);
    }
}


export const updateValue=async({key,value,ttl})=>
{
    try {
        return await setValue({key,value,ttl})
    } catch (error) {
        console.log(`fail to update Operation`,error);
    }
}


export const getValue=async({key})=>
{
    try {
        return await redis_client.get(key) 
    } catch (error) {
        console.log(`fail to get Operation`,error);
    }
}
export const ttl=async({key})=>
{
    try {
        return await redis_client.ttl(key)
    } catch (error) {
        console.log(`fail to ttl Operation`,error);
    }
}
export const exists=async({key})=>
{
    try {
        return await redis_client.exists(key)
    } catch (error) {
        console.log(`fail to ttl Operation`,error);
    }
}
export const expire=async({key,ttl})=>
{
    try {
        return await redis_client.expire(key,ttl)
    } catch (error) {
        console.log(`fail to expire Operation`,error);
    }
}
export const deleteKey=async(key)=>
{
    try {
        if(!key.length) return 0 
        return await redis_client.del(key)
    } catch (error) {
        console.log(`fail to delete Operation`,error);
    }
}
export const Keys=async(pattern)=>
{
    try {
        return await redis_client.keys(`${pattern}*`)
    } catch (error) {
        console.log(`fail to keys Operation`,error);
    }
}


export const incr=async(key)=>
{
    try {
        return await redis_client.incr(key)
    } catch (error) {
         console.log(`fail to inc Operation`,error);
    }
}


