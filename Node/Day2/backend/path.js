





import path from "path"

// const filepath =path.join("documents", "reports", "students.csv" )

// console.log(filepath);

// const filename = path.basename(filepath)

// console.log(filename);

// const ext = path.extname(filename)
// console.log(ext);

// const foldername = path.dirname(filepath)
// console.log(foldername);



//<----Task-2----->//


import fs from 'fs'
import { log } from "console";

const filefolder =path.join("documents", "reports" )

console.log(filefolder);

const filepath = path.join(filefolder,"student.txt")


fs.mkdir(filefolder,{recursive:true},()=>{
    console.log('successfully created');
    
})

fs.writeFile(filepath,"name:moni\n",{flag:"wx"},()=>{
    console.log('filecreated');
    
})

fs.appendFile(filepath,"course:react\n",()=>{
    console.log('updated');
    
})


fs.unlink(filepath,()=>{
    console.log(filepath);
    
})