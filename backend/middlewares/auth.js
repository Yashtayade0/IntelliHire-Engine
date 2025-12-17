import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js"

export const protectRoute = async (req,res,next)=>{
    let token = req.headers.token;
    // Support Authorization: Bearer <token>
    if (!token && req.headers.authorization) {
        const parts = req.headers.authorization.split(' ');
        if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
            token = parts[1];
        }
    }
    if(!token){
        token = req.body.token || req.query.token;
    }
    if(!token){
        return res.status(401).json({success:false, message : "No token provided"});
    }

    try {
        // console.log("Token", token)
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // console.log("Decoded", decoded);

        const userId = decoded.id || decoded.userId || decoded._id;
        const user = await userModel.findById(userId).select('-password');

        if(!user){
            return res.status(404).json({success:false, message : "User not found"});
        }

        req.user = user;
        next();
    } catch (error) {
        console.log("Error in auth",error);
    
        return res.status(401).json({success:false, message : "Invalid token"});
    }
}