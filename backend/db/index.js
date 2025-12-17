import mongoose from "mongoose";

export const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    // Fail fast if env var is missing
    if (!uri || typeof uri !== "string" || uri.trim().length === 0) {
        const msg = "❌ MONGODB_URI is missing or empty. Add it to your environment (.env).";
        console.error(msg);
        throw new Error(msg);
    }

    // Prefer clear errors over silent buffering when not connected
    mongoose.set("bufferCommands", false);

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
        });

        mongoose.connection.on("connected", () => {
            console.log("✔ Mongoose connected to DB");
        });
        mongoose.connection.on("error", (err) => {
            console.error("❌ Mongoose connection error:", err);
        });
        mongoose.connection.on("disconnected", () => {
            console.warn("⚠ Mongoose disconnected from DB");
        });

        console.log("✔ Successfully connected to MongoDB");
        return mongoose.connection;
    } catch (error) {
        console.error("❌ Error connecting to MongoDB:", error);
        // Propagate error so server startup can abort
        throw error;
    }
};