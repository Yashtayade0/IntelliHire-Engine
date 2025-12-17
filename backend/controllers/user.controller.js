import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/utils.js";
import { uploadResume } from "../utils/supabase.js";
import Resume from "../models/resume.model.js";
import pdfParse from "pdf-parse";
import FormData from "form-data";
import fetch from "node-fetch";

const NLP_BASE = process.env.NLP_BASE_URL || "http://127.0.0.1:8001";


//user signup controller
export const signUp = async (req,res)=>{
    const {email,fullName,password} = req.body;
    console.log("Signup Request Body:", req.body);
    try {
        if(!email || !fullName || !password){
            return res.status(400).json({success:false, message : "All fields are required"});
        }

        const existingUser = await userModel.findOne({email});
        if(existingUser){
            return  res.status(409).json({success:false, message : "User with this email already exists"});
        }

        const salt = await bcrypt.genSalt(10);  

        const hashedPassword = await bcrypt.hash(password,salt);

        const newUser = await userModel.create({ fullName, email, password: hashedPassword });

        const token = generateToken(newUser._id);
        console.log("Generated Token:", token);
        console.log("New User Created:", newUser);
        return res.status(201).json({success:true, message : "User created successfully", userdata : newUser, token : token});


    } catch (error) {
        console.log(error)
        return res.status(500).json({success:false, message : "Internal Server Error"});
    }
}


//user login controller
export const login = async (req,res)=>{
    const {email,password} = req.body;
    console.log("Login Request Body:", req.body);

    try{
        if(!email || !password){
            return res.status(400).json({success:false, message : "All fields are required"});
        }

        const userData = await userModel.findOne({email});

        if(!userData){
            return res.status(404).json({success:false, message : "User not found"});
        }

        const isPasswordMatch = await bcrypt.compare(password,userData.password);

        if(!isPasswordMatch){
            return res.status(401).json({success:false, message : "Invalid credentials"});
        }

        const token = generateToken(userData._id);

        return res.status(200).json({success:true, message : "Login successful", userdata : userData, token : token});

    }
    catch(error){
        return res.status(500).json({success:false, message : "Internal Server Error"});
    }
} 

//controller to check user is authenticated

export const checkAuth = async(req,res)=>{
    res.json({success:true, message : "User is authenticated", userdata : req.user});
}


//update profile controller

export const updateProfile = async(req,res)=>{
    

    try {
        const {fullName,bio,profilePic} = req.body;
        

        const userId = req.user._id;
        let updatedUser;

        if(!profilePic){
            updatedUser = await userModel.findByIdAndUpdate(userId, {fullName,bio}, {new : true});
        }else{
            const upload = await cloudinary.uploader.upload(profilePic)

            const updatedUser = await userModel.findByIdAndUpdate(userId, {fullName,bio, profilePic : upload.secure_url}, {new : true});

            return res.status(200).json({success:true, message : "Profile updated successfully", userdata : updatedUser} ); 
        }
    } catch (error) {
        console.log("Error in updating profile",error);
        res.status(500).json({success:false, message : "Internal Server Error"});
    }
}

export const uploadUserResume = async (req, res) => {
    try {
        // Expecting multer to provide a single file in req.file
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        const userId = req.user._id;
        const result = await uploadResume(req.file, userId);

        // Send file to NLP service for processing (PDF/DOCX → text, cleaning, skills, summary)
        let extractedText = "";
        let skills = [];
        let extractedSummary = "";

        try {
            const fd = new FormData();
            fd.append('file', req.file.buffer, {
                filename: req.file.originalname || 'resume',
                contentType: req.file.mimetype || 'application/octet-stream'
            });
            const resp = await fetch(`${NLP_BASE}/process`, {
                method: 'POST',
                body: fd,
                headers: fd.getHeaders()
            });
            if (resp.ok) {
                const data = await resp.json();
                extractedText = data?.text || "";
                skills = Array.isArray(data?.skills) ? data.skills : [];
                extractedSummary = data?.summary || "";
            } else {
                const t = await resp.text();
                console.log('NLP /process error:', t);
            }
        } catch (err) {
            console.log('Error calling NLP /process:', err);
        }

        // Persist resume metadata in MongoDB
        const resumeDoc = await Resume.create({
            userId,
            resumeUrl: result?.publicUrl || result?.url || result?.path || "",
            resumeText: extractedText,
            skills,
            summary: extractedSummary
        });

        return res.status(200).json({
            success: true,
            message: "Resume uploaded successfully",
            data: {
                ...result,
                mongoId: resumeDoc._id,
                extractedSummary,
                skills
            }
        });
    } catch (error) {
        console.log("Error uploading resume:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}
