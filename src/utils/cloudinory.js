import {v2 as cloudinsry} from "cloudinary";
import fs from "fs";


cloundinary.config({
    cloud_name:process.env.CLODINARY_CLOUD_NAME, 
        api_key: process.env.CLODINARY_API_KEY, 
        api_secret: process.env.CLODINARY_API_SECRET
});

const uploadfile = async (localfilepath) => {
    try{
        if(!localfilepath) return null
        // upload the file on cloudinary
     const result = await cloundinary.uploader.upload(localfilepath, {
        resource_type:"auto"
      })
      // file has been uploaded successfull
      console.log("file is uploaded on cloudinary", 
        result.url);
        return result;
    } catch(error) {
        fs.unlinkSync(localfilepath) // remove the locally saved temporary file as the upload opreation got failed
        return null;
    }
}
    export {uploadfile}