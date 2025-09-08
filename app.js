if(process.env.NODE_ENV != "production"){
require('dotenv').config();
}
const express=require("express");
const app=express();
const mongoose=require("mongoose");
const path=require("path");
const Listing=require("./models/listing.js");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError=require("./utils/ExpressError.js");
const session=require("express-session");
const MongoStore = require('connect-mongo');
const flash=require("connect-flash");
const passport=require("passport");
const LocalStratergy=require("passport-local");
const User=require("./models/user.js");


const listingRoute=require("./router/listing.js");
const reviewRoute=require("./router/review.js");
const userRoute=require("./router/user.js");

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"\public")));
app.use(express.urlencoded({extended:true}))
app.use(methodOverride('_method'));
app.engine("ejs",ejsMate);
const dbUrl=process.env.ATLASDB_URL;
main().then(()=>{console.log("connection sucessfull")}).
catch((err)=>{console.log(err)});
//"mongodb://127.0.0.1:27017/wanderlust"

async function main(){
    mongoose.connect(dbUrl);
}

const store=MongoStore.create({ 
    mongoUrl: dbUrl,
    crypto: {
    secret: process.env.SECRET,
    },
    touchAfter:24 * 3600,
});
store.on("error",()=>{
    console.log("Error in mongo session store",err);
});

const sessionOptions={
    store,
    secret: process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now() + 7*24*60*60*1000,
        maxAge:  Date.now() + 7*24*60*60*1000,
        httponly:true
    }
}


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStratergy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//app.get("/",(req,res)=>{
 //   res.send("ROUTE is working")
//});

app.get("/testlistings",async (req,res)=>{
    res.send("test passed");
});

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
});
/*
app.get("/demoUser", async (req, res) => {
    let fakeUser = new User({
        email: "student@gmail.com",
        username: "delta-student",
    });
    let newUser = await User.register(fakeUser, "helloworld");
    res.send(newUser);
});*/

app.use("/listings",listingRoute);
app.use("/listings/:id/reviews",reviewRoute);
app.use("/",userRoute);


app.all("*",(req,res,next)=>{
    next(new ExpressError(404,"Page not Found! "));
});

app.use((err,req,res,next)=>{
    let{statusCode=505,message="Something went wrong"}=err;
    // res.status(statusCode).send(message);
    res.status(statusCode).render('error.ejs',{message})
});

app.listen(8080,()=>{
    console.log("app is listening at port 8080");
});

