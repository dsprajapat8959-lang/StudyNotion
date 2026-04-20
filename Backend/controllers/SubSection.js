const SubSection = require("../models/SubSection");
const Section = require("../models/Section");
require("dotenv").config();
const { uploadImageToCloudinary } = require("../utiils/imageUploader");

exports.createSubSection = async(req, res) => {
    
    try {
         // Fetch data and file
         const {title, description, timeDuration, sectionId} = req.body;
         const video =  req.body.videoFile;

        // validation
        if(!title || !description || !timeDuration ||!video || !sectionId){
            return res.status(404).json({
                success: false,
                message: "Field data is missing"
            })
        }

        // upload a video
        const uploadedVideo = await uploadImageToCloudinary(video, process.env.FOLDER_NAME)
        const videoUrl = uploadedVideo.secure_url

        // create a subSection
        const newSubsection = await SubSection.create({title,timeDuration,description,videoUrl})

        // update section
        const updateSection = await Section.create({_id: sectionId},
            {
                $push:{subSection: newSubsection._id}
            },
            {new: true}
        )

        // send response
        res.status(200).json({
            success: true,
            message: "Sub section created"
        })
        
    } catch (error) {
        console.log("Error occured in creating sub section: ", error)
        res.status(500).json({
            success: false,
            message: "Creating sub section failed"
        })
        
    }
  
}

exports.updateSubSection = async(req,res) => {
    try {
        
        // fetch data
        const {title, description, timeDuration,subSectionId} = body.req;

        // Validation
        if(!subSectionId){
            return res.status(404).json({
                success: false,
                message: "Id is empty"
            })
        }

        // Find and update
        const updatedSubSection = await SubSection.findOneAndUpdate(
            {_id: subSectionId},
            {
                title:title,
                description: description,
                timeDuration: timeDuration
            },
            {new: true}
        )

        // send response
        res.status(200).json({
            success: true,
            data: updatedSubSection,
            message: "Updated successfully"
        })
        
    } catch (error) {
        console.log("Error occured in updating a sub section: ", error)
        res.status(500).json({
            success: false,
            message: "Updating sub section failed"
        })
        
        
    }
}

exports.deleteSubSection = async (req, res) => {
    try {
        const {subSectionId} = req.body;
        await SubSection.deleteOne({_id: subSectionId});
        res.status(200).json({
            success: true,
            message: "Deleting subsection successfully"
        })
        

    } catch (error) {
         console.log("Error occured in deleting sub section: ", error)
            res.status(500).json({
                success: false,
                message: "deleting sub section failed"
            })
        
    }

}
