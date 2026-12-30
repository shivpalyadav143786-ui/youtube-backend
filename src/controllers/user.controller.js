import { asyancHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { cloudinary, uploadfile } from "../utils/cloudinory.js";
import {ApiResponse} from "../utils/ApiResponse.js";
const registerUser = asyancHandler(async (req, res) => {
    // get user details from frontend
    
    console.log("Body:", req.body);
   const { fullname, email, username, password } = req.body
   console.log("email:",email);
 // validation - not null 
  if (
    !fullname?.trim() ||
    !email?.trim() ||
    !username?.trim() ||
    !password?.trim()
) {
    throw new ApiError(400, "All fields are required");
}
 // check if already exists: username, email
const exisedUser =  await User.findOne({
    $or: [{username} ,{email}]
})
if(exisedUser){
    throw new ApiError(409, "User with email or username already exists");
}
 // check for imsges, check for avatar 
 //  console.log(req.files);
  const avatarLocalPath = req.files?.avatar?.[0]?.path;

  let coverimglocalpath;
  if (req.files && Array.isArray(req.files.coverimg)&& req.files.coverimg.length > 0){
    coverimglocalpath = req.files.coverimg[0].path
  }
 // const coverimglocalpath = req.files?.coverimg?.[0]?.path;
//console.log("Avatar:", avatarLocalPath);
// console.log("Cover Image:", coverimglocalpath);

  if(!avatarLocalPath){
    throw new ApiError(400, "Avatar file is required")
  }
   // upload them to cloudinary , avatar 
const avatar = await uploadfile(avatarLocalPath)
const coverimg = await uploadfile(coverimglocalpath)
if(!avatar){
    throw new ApiError(400, "Avatar file is required")
}
  // create user object - create entry in db
  const user = await User.create({
    fullname,
    avatar: avatar.url,
    coverimg: coverimg?.url || "",
    email,
    password,
    username: username.toLowerCase()
  })
    // remove password and refresh token field from response

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    // check for user creation
    if(!createdUser){
        throw new ApiError(500, "Something went wrong while creating user")
    }
 // return response
  return res.status(201).json(
    new ApiResponse(200, createdUser, " User registered successfully")
  )
});

export { registerUser }