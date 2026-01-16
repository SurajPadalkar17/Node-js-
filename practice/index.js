const http = require('http');
const fs = require('fs');
const url = require('url');
const express = require('express');

const app = express();

app.get('/',(req, res)=> {
     res.end("Homepage"+ req.query.name)
});

app.get('/about',(req, res)=>{
    res.send("ABout page")
})


function  myhandler(req,res){
    const log = `${Date.now()}: ${req.method} ${req.url} New req received \n`;
    const myurl = url.parse(req.url , true);
    console.log(myurl);

    fs.appendFile("log.txt", log, (err, data) => { 
        switch (myurl.pathname) {
            case "/":
                res.end("Homepage");
                break;
            case "/about":
                const username = myurl.query.myname;
                res.end(`hi , ${username}`);
                break;
            default:
                res.end("Not Found 404");
        }
        console.log("new Req Received ");
    });
}

const myserver = http.createServer(app);

myserver.listen(8000, () => {
    console.log("server is listening on port 8000");
});

