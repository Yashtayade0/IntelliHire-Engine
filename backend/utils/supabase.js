import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_PROJECTURL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const uploadResume = async (file, userId) => {
  // 1️⃣ Validate file type
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error("Only PDF or DOCX files are allowed");
  }

  // 2️⃣ Validate file size (10 MB)
  const MAX_SIZE = 10 * 1024 * 1024; // ✅ 10 MB
  if (file.size > MAX_SIZE) {
    throw new Error("File size exceeds 10 MB");
  }

  // 3️⃣ Preserve extension
  const ext = file.originalname.split(".").pop();

  // 4️⃣ User-scoped path
  const filePath = `resumes/${userId}/${Date.now()}.${ext}`;

  // 5️⃣ Upload
  const { data, error } = await supabase.storage
    .from("resumes")
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: true
    });

  if (error) throw error;

  // 6️⃣ Public URL
  const { data: urlData } = supabase.storage
    .from("resumes")
    .getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: urlData.publicUrl
  };
};
