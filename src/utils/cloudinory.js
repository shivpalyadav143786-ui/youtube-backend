import {v2 as cloudinary} from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config({path: "./.env"})

cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET
});

// just ab edit 


const uploadfile = async (localfilepath) => {
    try{
        if(!localfilepath) return null
        // upload the file on cloudinary
     const result = await cloudinary.uploader.upload(localfilepath, {
        resource_type:"auto"
      })
      // file has been uploaded successfull
     // console.log("file is uploaded on cloudinary", 
      //  result.url);
      fs.unlinkSync(localfilepath)
        return result;
        
    } catch(error) {
    console.log("CLOUDINARY ERROR:", error);

    if (fs.existsSync(localfilepath)) {
        fs.unlinkSync(localfilepath);
    }

    return null;
}
}
    export {cloudinary, uploadfile };