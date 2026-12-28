const jwt=require('jsonwebtoken');
const JWT_SECRET="Namanl@vCinema";

const fetchUser=(req,res,next)=>{
  //geting token from request header
  const token=req.header('auth-token');

  
  if(!token){
    return res.status(401).send("authenticate using valid token");
  }
  try{
     // Verify the token
        const data = jwt.verify(token, JWT_SECRET);

        // Get user information
        req.user = data.user;

        // Move to the next route
        next();

  }
  catch(error){
    return res.status(401).send(error.message);
  }
}
module.exports=fetchUser;