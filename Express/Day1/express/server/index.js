import express from 'express'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import os from 'os'

// import http from 'http'
// console.log(http);

dotenv.config()



console.log(express);


const app = express()

const PORT = process.env.PORT || 3000



app.listen(PORT,()=>{

    console.log(`Server Running on http:\\localhost:${PORT}`);
    
})

//Path

// const filePath=path.join("notes","node","demo.txt")
// console.log(filePath);

// const fileName=path.basename(filePath)
// console.log(fileName);

// const folderName=path.dirname(filePath)
// console.log(folderName);

// const extensionName=path.extname(filePath)
// console.log(extensionName);

// const fullPath=path.resolve(filePath)
// console.log(fullPath);


//File

const filePath=path.resolve("demo.txt")
fs.writeFile(filePath,"Name:Hima\n",()=>{
    console.log("File Created");
    
})

fs.readFile(filePath,"utf-8",(error,datas)=>{
    console.log(datas);
    
})


fs.appendFile(filePath,"Course:Mern/n",()=>{
    console.log("File Updated");
    
})



//OS

// const filePath=path.join("node","notes")

// console.log(os.arch);


