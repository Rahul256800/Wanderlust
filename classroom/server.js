const express =require("express");
const app=express();
const session = require('express-session')
const flash=require('connect-flash');

/*
const users=require("./router/user.js");
const posts=require("./router/post.js");
const cookieParser=require("cookie-parser");

app.listen(3000,()=>{
    console.log("App is listening at port 30000");
});
app.use(cookieParser());
app.get("/",(req,res)=>{
    res.send("I am rooot");
    console.dir(req.cookies);
});

app.use("/users",users);
app.use("/posts",posts);

app.get("/setcookies",(req,res)=>{
    res.cookie("greet","namaste");
    res.cookie("bramhos","Madeinindia");
    res.send("Sending cookies");
});*/
app.listen(3000,()=>{
    console.log("App is listening at port 30000");
});
const sess={secret:"rimg",
    resave:false,
    saveUninitialized:true,
}

app.use(session(sess));

app.get("/",(req,res)=>{
    if(req.session.count){
        req.session.count++;
    }
    else{
    req.session.count=1;
    }
    res.send(`I am  with ${req.session.count}` );
});
app.get("/register",(req,res)=>{
    let {name="ananymous"}=req.query;
    req.session.name=name;
    res.send(name);
});
app.get("/hello",(req,res)=>{
    res.send(`hello ${req.session.name}`);
});

