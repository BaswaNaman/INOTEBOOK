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

// ROUTE 2: Update existing note using PUT "/api/notes/updatenote" .LOGIN REQUIRED 
router.put('/updatenote/:id',fetchUser,async(req,res)=>{
  const{title,description,tag}=req.body;
  //create new note object
  const newNote={};
  if(title){newNote.title=title};
  if(description){newNote.description=description};
  if(tag){newNote.tag=tag};
  let note =await Note.findById(req.params.id);
  if(!note){
    return res.status(404).send("not found")
  }
  if(note.user.toString() !==req.user.id){
    return res.status(401).send("not allowed");
  }
  //updating the existing note using the newNote object and user id for reference of the note whoch must be an object not string 
  note = await  Note.findByIdAndUpdate(req.params.id, {$set: newNote},{returnDocument:'after'})
  res.json({note});
})

// ROUTE 3: Delete existing notes using: DELETE "/api/notes/deletenote". login required 
router.delete('/deletenote/:id',fetchUser,async(req,res)=>{
  
  try{
    //find the note to be delete and delete it
  let note =await Note.findById(req.params.id);
  if(!note){
    return res.status(404).send("not found")
  }
  if(note.user.toString() !==req.user.id){
    return res.status(401).send("not allowed");
  }

  note = await  Note.findByIdAndDelete(req.params.id)
  res.send("success note has been deleted");
  }
   catch(error){
      return res.status(500).json({
        error: "Internal server error"
    });
    }
  
})

//ROUTE 4: GET all notes 
router.get('/fetchallnotes',fetchUser,async(req,res)=>{
  
  const notes=await Note.find({user:req.user.id});

  res.json(notes);
});
module.exports=router;