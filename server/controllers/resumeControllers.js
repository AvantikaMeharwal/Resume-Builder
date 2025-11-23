import imageKit from "../configs/imageKit.js";
import Resume from "../models/Resume.js";
import fs from 'fs';

//controller for creating a new resume
// POST: /api/resumes/create

export const createResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { title } = req.body;

    const newResume = await Resume.create({ userId, title });

    return res.status(201).json({ message: 'Resume created successfully', resume: newResume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// --- NEW CONTROLLER FOR DELETING A RESUME ---
// DELETE: /api/resumes/:id
export const deleteResume = async (req, res) => {
  try {
    const userId = req.userId;
    const {resumeId} = req.params; 

    // 1. Find the resume and check ownership before deletion
    await Resume.findOneAndDelete({userId,_id: resumeId });

    //return success message
    return res.status(200).json({ message: 'Resume deleted successfully' });

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

//get user resume by id
// GET: /API/resumes/get

export const getResumeById = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params; 

    const resume = await Resume.findOne({ userId, _id: resumeId });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    resume.__v = undefined;
    resume.createdAt = undefined;
    resume.updatedAt = undefined;

    return res.status(200).json({ resume });

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

//get resume by id public
// GET: /api/resumes/public

export const getPublicResumeById = async (req, res)=>{
    try {
        const {resumeId} = req.params;
        const resume = await Resume.findOne({public: true,_id: resumeId})

        if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
    }

        return res.status(200).json({resume})
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
}

// controller for updating a resume
// PUT: /api/users/update
export const updateResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId, resumeData, removeBackground } = req.body;

    if (!resumeId || !resumeData) {
      return res.status(400).json({ message: "Missing resumeId or resumeData" });
    }

    let parsedData = JSON.parse(resumeData);

    // 👉 Handle Image Upload
    if (req.file) {
      const imagePath = req.file.path;
      const fileStream = fs.createReadStream(imagePath);

      const uploaded = await imageKit.upload({
        file: fileStream,
        fileName: "resume-image.png",
        folder: "user-resumes",
        transformation: {
          pre:
            "w-300,h-300,fo-face,z-0.75" +
            (removeBackground === "yes" ? ",e-bgremove" : "")
        }
      });

      parsedData.personal_info = parsedData.personal_info || {};
      parsedData.personal_info.image = uploaded.url;

      fs.unlinkSync(imagePath);
    }

    // ⭐ CORRECT UPDATE LOGIC
    const updatedResume = await Resume.findByIdAndUpdate(
      resumeId,
      { $set: { ...parsedData } },
      { new: true }
    );

    return res.json({
      message: "Saved successfully",
      resume: updatedResume
    });

  } catch (error) {
    console.log("Update Resume Error:", error);
    return res.status(500).json({ message: error.message });
  }
};
