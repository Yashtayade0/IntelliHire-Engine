import express from 'express';
import cors from 'cors';
import { connectDB } from './db/index.js';
import 'dotenv/config.js';
import userRouter from './routes/user.routes.js';
import jobsRouter from './routes/jobs.routes.js';


const app = express();

app.use(cors({
    origin : '*'
}))

app.use(express.json({limit:'10mb'}));

const PORT = process.env.PORT || 5000;


app.get('/', (req, res)=>{
    res.send("IntelliHire Engine Backend is running");
});

await connectDB()
.then(()=>{
    app.listen(PORT, ()=>{
        console.log(`✔ Server is running on port ${PORT}`);
    }); 
})
.catch((error)=>{
    console.log("❌ Failed to start server:", error);
});




//user routes
app.use('/api/user', userRouter);
//jobs matching routes
app.use('/api/jobs', jobsRouter);

