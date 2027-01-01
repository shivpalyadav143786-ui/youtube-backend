import { asyancHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { cloudinary, uploadfile } from "../utils/cloudinory.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// comman for Access and genrate token
const genreteAndRefreshTookens = async (userID) => {
  try {
    const user = await User.findById(userID)
   const accesstoken = user.generateAccessToken()
   const refreshtoken = user.generateRefreshToken()
   
   user.refreshtoken = refreshtoken
   await user.save({validaterBeforeSave: false})

   return {accesstoken,refreshtoken}

  } catch (error) {
    throw ApiError(500, "Something went wrong while genrating refresh and access token")
  }
}
// register user
const registerUser = asyancHandler(async (req, res) => {
  // get user details from frontend

  console.log("Body:", req.body);
  const { fullname, email, username, password } = req.body
  console.log("email:", email);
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
  const exisedUser = await User.findOne({
    $or: [{ username }, { email }]
  })
  if (exisedUser) {
    throw new ApiError(409, "User with email or username already exists");
  }
  // check for imsges, check for avatar 
  //  console.log(req.files);
  const avatarLocalPath = req.files?.avatar?.[0]?.path;

  let coverimglocalpath;
  if (req.files && Array.isArray(req.files.coverimg) && req.files.coverimg.length > 0) {
    coverimglocalpath = req.files.coverimg[0].path
  }
  // const coverimglocalpath = req.files?.coverimg?.[0]?.path;
  //console.log("Avatar:", avatarLocalPath);
  // console.log("Cover Image:", coverimglocalpath);

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required")
  }
  // upload them to cloudinary , avatar 
  const avatar = await uploadfile(avatarLocalPath)
  const coverimg = await uploadfile(coverimglocalpath)
  if (!avatar) {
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
  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while creating user")
  }
  // return response
  return res.status(201).json(
    new ApiResponse(200, createdUser, " User registered successfully")
  )
});

// login user
const loginuser = asyancHandler(async (req, res) => {

  //req.body se --> data lena hai
  const { email, username, password } = req.body
  //username or email base pe acsses dena
  if (!username || !email) {
    throw new ApiError(400, "username or password is required")
  }
  // find the user
  const user = await User.findOne({
    $or: [{ username }, { email }]
  })
  // if user mila hi nhi 
  if (!user) {
    throw new ApiError(404, "user does not exist")
  }
  //password check
  const isPasswordValid = await user.isPasswordCorrect(password)

  if (!isPasswordValid) {
    throw new ApiError(404, "Invalid user credentials")
  }

  // access and refresh token genreate
  const {accesstoken, refreshtoken} = await 
  genreteAndRefreshTookens(user._id)
  // optinal step 
  const loggedInUser = await User.findById(user._id).select("-password -refreshToken")
  
   // send cookie
const options = {
    httpOnly:true,
    secure: true
  }

  return res.status(200)
  .cookie("accessToken",accesstoken,options)
  .cookie("refreshToken", refreshtoken,options)
  .json(
    new ApiResponse(
      200,
      {
        user:loggedInUser,accesstoken,refreshtoken
      },
      "User logged in Successfully"
    )
  )

});

// logged out user
const logoutUser = asyanHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: undefined
      }
    },
    {
      new : true
    }
  )
  const options = {
    httpOnly:true,
    secure: true
  }
  return res.status(200)
  .clearCookie("accessToken", options)
  .clearCookie("refreshToken", options)
  .json(new ApiResponse(200, {}, "User logged out successfully"))
});


export { registerUser, loginuser , logoutUser }