const User = require("../model/user");
const { model } = require("mongoose");

module.exports.signupForm = (req,res) => {
    res.render("user/signup");
}

module.exports.signup = async (req,res) =>{
    try{
        let {username,email,password} = req.body;
        const newUser = new User({username,email});
        const registerdUser = await User.register(newUser,password);
        console.log(registerdUser);
        req.login(registerdUser,(err) =>{
            if(err){
                return next(err);
            }
            req.flash("success","User is Registered in wanderlust");
            res.redirect("./listings");
        })
        
    }catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
    }
}

module.exports.loginForm = (req,res) =>{
    res.render("user/login");
}

module.exports.login =  async(req,res) =>{
    req.flash("success","Welcom back to your wounderLust Account");
    let redirectUrl = res.locals.redirectUrl || "/listings"
    res.redirect(redirectUrl);
}

module.exports.logout = (req,res,next) =>{
    req.logout((err) =>{
        if(err){
            return next(err);
        }
        req.flash("success","Your Successfully Logout!");
        res.redirect("/listings");
    })
}