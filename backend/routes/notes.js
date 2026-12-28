const express =require('express');
const router=express.Router();
const Note = require('../models/Note');
const fetchUser=require('../Middleware/fetchUser');
const { body, validationResult } = require('express-validator');
// ROUTE 1: insert notes
router.post('/addnotes',[
  body('title',"title is required for the note"),
  body('description',"description is required for the note")
],
  fetchUser,async(req,res)=>{
 const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
  
    try{
      const {title,description,tag} =req.body;
      const note = await Note.create({
      title,description,tag,user:req.user.id
    })
    res.json(note);
    }
    catch(error){
      return res.status(500).json({
        error: "Internal server error"
    });
    }
  });  
//ROUTE 2: GET all notes 
router.get('/fetchallnotes',fetchUser,async(req,res)=>{
  
  const notes=await Notes.find({user:req.user.id});

  res.json(notes);
});
module.exports=router;