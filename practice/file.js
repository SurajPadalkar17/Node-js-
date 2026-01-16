const fs = require("fs")
const os = require("os")
// fs.writeFileSync("./text.txt","Hello World");

console.log(os.cpus().length);
const data = fs.readFileSync("./text.txt","utf-8");
 
console.log(data);


// //for asyn operation we cannot store the data in varible 
// fs.readFile("./text.txt","utf-8",(err,data)=>{
//     if(err){
//         console.log("Error",err);   
//     }
//     else{
//        console.log(data);   
//     }
// });

