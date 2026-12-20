
//Path


// import path from 'path'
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


//file

// import path from "path";
// import fs from "fs"

// const filePath=path.resolve("demo.txt")
// fs.writeFile(filePath,"Name:Hima\n",()=>{
//     console.log("File Created");
    
// })

// fs.readFile(filePath,"utf-8",(error,datas)=>{
//     console.log(datas);
    
// })


// fs.appendFile(filePath,"Course:Mern/n",()=>{
//     console.log("File Updated");
    
// })


//Process

import path from 'path'
import fs from 'fs'
import process from 'process'

const filePath=path.join("nodes","notes")
const name=process.argv[1] || "Bala"
console.log(name);

console.log(process);



const port=process.env.PORT || 3000
console.log(port);



    




