import { asyancHandler } from "../utils/asyncHandler.js";

const registerUser = asyancHandler(async (req, res) => {
    res.status(200).json({
        message: "chai or code"
    })
})

export { registerUser }