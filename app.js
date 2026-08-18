
if(process.env.NODE_ENV != "production"){
    require('dotenv').config()
}



const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");

const dbUrl = process.env.ATLASDB_URL;
console.log("MongoDB URL loaded:", !!dbUrl);
const Listing = require("./model/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("express-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./model/user.js");

const listingsRouter = require("./Routes/listing.js");
const reviewsRouter = require("./Routes/review.js");
const userRouter = require("./Routes/user.js");
const {isLoggedin} = require("./middleware.js");


app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));
app.use(cookieParser());


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter:24 * 3600,
});

store.on("error",(err) =>{
    console.log("ERROR ON MONGO SESSION STORE",err);
})

const sessionOptions = {
    store,
    secret :process.env.SECRET,
    resave: false,
    saveUninitialized:true,
    cookie:{
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly:true,
    }
}

// app.get("/",(req,res)=>{
//     res.send("Hi,I am Root");
// });


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next) =>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})

// app.get("/demo",async (req,res) =>{
//     let fakeUser = new User({
//         email:"uyyalashivanagaraju27@gmail.com",
//         username:"Shiva",
//     });

//     let newUser = await User.register(fakeUser,"Shivanagaraju");
//     res.send(newUser);
// });


async function main() {
    await mongoose.connect(dbUrl, {
        serverSelectionTimeoutMS: 10000
    });

    console.log(" Connected to MongoDB Atlas");
}

main().catch(err => {
    console.log(" MongoDB connection error:");
    console.log(err.message);
});


    app.use("/listings",listingsRouter);
    app.use("/listings/:id/reviews",reviewsRouter);
    app.use("/",userRouter);

app.use((req,res,next)=>{
    next(new ExpressError(404,"Page not Found"));
})

app.use((err,req,res,next)=>{
    let {statusCode = 500,message="Page not Found"} = err;
    res.status(statusCode).render("error.ejs",{err});
    // res.status(statusCode).send(message);
})



app.listen(8080,()=>{
    console.log("server is listening to port 8080");
});
