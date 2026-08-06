
require("dotenv").config();//reading the .env file
//console.log(process.env.MONGODB_URI);

const express = require("express");
const cors = require("cors");//different porta error ko minimize krny ky liye
const mongoose = require("mongoose");//to connect the backend with mongodb
const bcrypt = require("bcrypt");//to hash the password being saved
const jwt = require("jsonwebtoken");//JWT is a token used when login is successfull
const User = require("./models/User");//we are making signup API Now,and login also

mongoose.connect(process.env.MONGODB_URI)
.then(function(){
console.log("MongoDB connected");
})

.catch(function(error){
console.log("MongoDB not connected");
console.log(error);
});

const app = express();
app.use(cors());//ports error ky issue ko khatam krny ky liye
app.use(express.json());//signup API(frontend sends data in JSON form. to read it, we write this line,if not written, require.body gives error)
const PORT = "3000";

function verifyToken(request,response,next){
    const authHeader = request.headers.authorization;
    if(!authHeader){//agar frontend request na bheje aur A.H empty ho, to authheader null hoga to us case main message jaye ga
        return response.status(401).json({
       message: "Token is missing",
        });
    }
        const token = authHeader.split(" ")[1];//spaces ki basis par todo, agar bearer shdwhi hai to hojaye ga ["Bearer" ,shdwhi] aur [1] ka matlb shdwhi hai to token aae ga
        try{
            const decoded = jwt.verify(token,process.env.JWT_SECRET);//yahan jwt verify hoga, agar token sahi hai to decode ky andar payload aaye ga
            request.user = decoded;//request ky andar user information ko append krdo
            next();//guard hai jo keh rha hai sab theek hai andar chaly jao(protected route main jao)

        }catch(error){//agar token expire ya ghalat ho to yai chalao
             return response.status(401).json({
             message: "Invalid Token"
           });
        }
    
}

app.get("/",function(request,response){
response.send("Authentication API is running");
});

app.post("/signup", async function(request,response) {
    try{
     const{name,email,password} = request.body;//destructing same as const name = request.body.name;

     const hashedPassword = await bcrypt.hash(password,10);//hashing the password

    const newUser = await User.create({//jo data ham ny receive kia hai from frontend, us ki basis par ham aik new user bana rhy hen
        name : name,//user.create aik new user bana rha hai in database, aur yai obj ham mongodb ko bhej rhy hen
        email : email,//name: name, email:email bhi likh skty hen
       password : hashedPassword,
    });//newUser = ka matlb hai ky jab ham newUser add kr rhy hen to mongodb hamen full document return krta hai
    response.json(newUser);//frontend ko dai rha hai in JSON form
    }catch(error){
        console.log(error);
        response.status(500).json({
            message: "Something went wrong",
        });
    }
    
});

app.post("/login", async function(request,response){
    try{
        const email = request.body.email;
const password = request.body.password;
const user = await User.findOne({email});//database say wo email dhoondh rhy hen

if(!user){//agar user nhi hai, aur user null hai to user not found message do
    return response.status(401).json({//return likhty hen taky neechy wali lines execute na hon
        message:"User Not Found",
    });
}
//agar email match kr jati hai to password check kro 
const isMatch = await bcrypt.compare(password,user.password);

if(!isMatch){//agar match nhi hua to error throw kro
    return response.status(401).json({//return likhty hen taky neechy wali lines execute na hon
        message:"Invalid Password",
    });
}

const token = jwt.sign({userID : user._id,//gies latest data, by id even if email waghera change hojaye
      
     },
      process.env.JWT_SECRET,
    {
        expiresIn : "1h",
    }
    );
    response.json({
        message : "Login Successful",token,
    });
    }
    catch(error){
        console.log(error);
         response.status(500).json({
            message: "Something went wrong",
        });
    }

});

app.get("/profile",verifyToken,async function(request,response){//database say name, email leni hai
    const user = await User.findById(request.user.userID);
    if(!user){
        return response.json({});
    }

    setTimeout(function(){
    response.json({
    message: "Welcome",
    name: user.name,
    email: user.email
});
    },6000);
    

    console.log("Profile request received");
});

app.listen(PORT,function(){
console.log(`Server is running on Port ${PORT}`);
});