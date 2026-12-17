
// require('dotenv').config()

import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app} from "./app.js";

dotenv.config({
    path: './.env'
})

connectDB()
.then(()=>{
    app.listen(process.env.PORT || 4000, () =>{
        console.log(`server is running at port : ${process.env.PORT}`);
    })
})
.catch((err) =>{
    console.log("MONGO DB connection failed !!! ", err)
})














/*
import express from "express";
const app = express()

// databse connect to 

;( async() => {
    try{
        await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        app.on("error", (err) => {
            console.error("ERROR:", err)
            throw error
        })

        app.listen(process.env.PORT,() =>{
            console.log(`App is listening on port ${process.env.PORT}`);


        })
    } catch (error){
        console.error("ERROR:", error)
        throw error
    }
} )() */