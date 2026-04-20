const cloudinary = require("cloudinary").v2;


exports.uploadImageToCloudinary = async(file, folder, height, quality) =>{
    try {
            const options = {folder};
            if(height){
                options.height = height;
            }
            
            if(quality){
                options.quality = quality;
            }

            const image = await cloudinary.uploader.upload(file.tempFilePath , options);
            return image;
                
    } catch (error) {
        console.log("Error occured while uploading image: ", error);
        
    }

}