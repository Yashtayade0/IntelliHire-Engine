import mongoose from "mongoose";


const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",        // name of User model
    required: true
  },
  resumeUrl: String,
  resumeText: String,
  skills: [String],
  summary: String,
  
},{timestamps : true });


const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;