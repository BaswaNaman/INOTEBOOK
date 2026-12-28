const express = require('express');
const User = require('../models/User');

const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt=require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const JWT_SECRET="Namanl@vCinema"
const fetchUser=require('../Middleware/fetchUser');
//ROUTE 1
// create a user using: POST "/api/auth/createuser". No login required
router.post('/createuser', [
      body('username', "username must be at least 3 characters").isLength({min:3}),
      body('email',"email is not valid").isEmail(),
      body('password', "password must be at least 6 characters").isLength({min:6}),
], async (req,res)=>{ 
  const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
  try{
     //Hashing and Salting of password
    const salt = await bcrypt.genSalt(10);
    const secPass = await bcrypt.hash(req.body.password, salt);
    //Entering user data in db
    const user= await User.create({
      username: req.body.username,
      email: req.body.email,
      password: secPass,
    });

    // object for further incertion of expire and userRole in token
const data={
  user:{
    id:user.id
  }
}
    // jwt token creation 
    const authToken = jwt.sign(data,JWT_SECRET);

    //just sending token as response
     res.json({authToken});
  }
  // checking for duplicate key error (code 11000) and returning a specific error message
  catch(error){
    if (error.code === 11000) {
        return res.status(409).json({
            error: "email already in use"
        });
    }

    return res.status(500).json({
        error: "Internal server error"
    });

  }
})

// ROUTE 2
// Authenticate user using: POST "/api/auth/login". No login required
router.post('/login', [
      body('email',"email is not valid").isEmail(),
      body('password', "Enter password").exists(),
], async (req,res)=>{
const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const {email,password}=req.body;

    try{
      const user=await User.findOne({email})
      if(!user){
        return res.status(400).json({error: "please enter valid credentials"})
      }
      const password_compare=await bcrypt.compare(password,user.password)
     if(! password_compare ){
         return res.status(400).json({error: "please enter valid credentials"})
     }

     const data={
  user:{
    id:user.id
  }
}
    // jwt token creation 
    const authToken = jwt.sign(data,JWT_SECRET);

    //just sending token as response
     res.json({authToken});
     
    }
    catch(error){
    return res.status(500).send(error.message);
    }
})

//Route 3
//Get loggedin user details using: post "api/auth/getuser"
router.get('/getuser',fetchUser,async(req,res)=>{
  try{
    // const user=await User.findById(req.user.id).select("-password");
    const user=req.user.id;
    res.send(req.user.id)
  }
  catch(error){
    return res.status(500).send(error.message);
  }
})
module.exports=router;