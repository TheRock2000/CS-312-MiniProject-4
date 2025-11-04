//This imports express, body parser, and uniqid modules for project
import express from 'express';
import bodyParser from 'body-parser';
import pkg from 'pg';
import cors from 'cors';
const {Client} = pkg;

//App constants
const app = express();
const PORT = 8000;

//Middleware
app.use(express.static('public'));
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

// DB connection and setup
const db = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'BlogDB',
  password: '1234',
  port: 5432,
});
db.connect();

//Session-ish (simple in-memory "active" user)
let activeUser = null;     

//Routes for the app
//Home route to display all posts
app.get('/api/blogs', async (req, res) => {
  try{
    const result = await db.query('select * from blogs');       //get all posts from db
    console.log(result.rows);                                   //log posts to console for debugging         
    res.json(result.rows.reverse());                            //return all posts as JSON

  }catch(err) {
    console.error(err);                                         //log any errors to console
    res.status(500).json({error: 'Server error'});              //return error response
  }
});

//route to handle registration
app.post('/api/register', async (req, res) => {
  //trim whitespace from user input or use empty string if not provided
  const user_id = req.body.userName ? req.body.userName.trim() : 
                  req.body.user_id ? req.body.user_id.trim() : '';       
  const password = req.body.password ? req.body.password.trim() : '';                                                   
  const name = req.body.realName ? req.body.realName.trim() : 
               req.body.name ? req.body.name.trim() : '';                

  try{

    //get user from db with the specified user_id
    const findUser = await db.query('Select * from users where user_id = $1', [user_id]);

    //determine if user already exists, if so let user know, else insert new user into db
    if(findUser.rows.length > 0){
      console.log("User already exists");
      res.status(400).json({success: false, error: "User already exists."});
    }else{
      const result = await db.query('Insert into users (user_id, password, name) values ($1, $2, $3)', [user_id, password, name]);
      console.log(result);
      res.json({success: true, message: "registration successful."});
    }
  }catch(err){
    console.error(err);
    res.status(500).json({error: 'Server error'});
  }
  
});

//route to handle login
app.post('/api/login', async (req, res) => {
  //trim whitespace from user input or use empty string if not provided
  const username = req.body.userName ? req.body.userName.trim() : 
                   req.body.user_id ? req.body.user_id.trim() : '';    
  const password = req.body.password ? req.body.password.trim() : '';    

  try{
    //get user from db with the specified user_id and password
    const result = await db.query('Select * from users where user_id = $1 and password = $2', [username, password]);
    
    //determine if user exists and if password is correct
    if(result.rows.length > 0){
      const user = result.rows[0];
      if(user.password === password){
        activeUser = user;                                                                    //set the active user object to the logged in user
        console.log(activeUser);                                                              //log the active user for debugging
        console.log("Login Successful");                                                      //log success
        res.json({success: true, user: {user_id: user.user_id, name: user.name}});            //return user info as JSON
      } else{
        console.log("Incorrect Password");                                                    //log incorrect password  
        res.status(401).json({success: false, error: "Incorrect Password."});                 //return error as JSON
      }
    } else{
      console.log("User not found");                                                          //log user not found     
      res.status(404).json({success: false, error: "User not found."});                       //return error as JSON

    }
  }catch(err){
    console.error(err);                                                                       //log any errors to console
    res.status(500).json({error: 'Server error'});
  }
});

//route to get current user
app.get('/api/me', (req, res) => {
  //return active user info if logged in
  if(activeUser){
    //sends user_id and name as a response
    res.json({user: {user_id: activeUser.user_id, name: activeUser.name}});
  } else {
    //error if no active user
    res.status(401).json({error: 'Not authenticated'});
  }
});

//Route to handle new post submissions
app.post('/api/blogs', async (req, res) => {
  const {userInput, title, user_id} = req.body;                           //itemize user input from the request body        
  const body = userInput;                                                 //use userInput as body (matching EJS form)

  if(!activeUser && !user_id){
    return res.status(401).json({error: 'Not authenticated'});
  }

  //use user_id from request if provided, otherwise use activeUser
  const currentUserId = user_id || activeUser.user_id;
  const currentUserName = activeUser ? activeUser.name : null;

  if(body && body.trim() !== ''
     && title && title.trim() !== '') {                                   //check if user input is not empty

    try {
      let currentName = currentUserName;
      //get user name if not in activeUser
      if(!currentName){
        const userResult = await db.query('select name from users where user_id = $1', [currentUserId]);
        if(userResult.rows.length > 0){
          currentName = userResult.rows[0].name;
        }
      }

      //insert new post into db & log result to console
      const result = await db.query('insert into blogs (creator_name, creator_user_id, title, body) values ($1, $2, $3, $4) RETURNING *', [currentName, currentUserId, title, body]);
      console.log(result);
      res.json({success: true, post: result.rows[0]});                    //return created post as JSON

    } catch (err) {
      console.error(err);
      res.status(500).json({error: 'Server error'});
    }

  } else {
    res.status(400).json({error: 'Title and body are required'});
  }
});

//Route to get single post for editing
app.get('/api/blogs/:id', async (req, res) => {
  console.log(req.params.id);                                                                   //log the id parameter for debugging    
  try {
    const result = await db.query('select * from blogs where blog_id = $1', [req.params.id]);   //get the post with the specified id from db
    //determine if post exists
    if (result.rows.length > 0) {
      const post = result.rows[0];                                                              //if post exists, store it in a variable      
      console.log(post);                                                                        //log the post for debugging        
      res.json(post);                                                                           //return post as JSON
    } else{
      res.status(404).json({error: 'Post not found'});                                          //if post does not exist, return error
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({error: 'Server error'});
  }
});

//Handles the editting of a post
app.put('/api/blogs/:id', async (req, res) => {
  const {title, userInput, user_id} = req.body;                                                 //get title and body from request
  const body = userInput;                                                                       //use userInput as body (matching EJS form)
  
  if(!activeUser && !user_id){
    return res.status(401).json({error: 'Not authenticated'});
  }

  const currentUserId = user_id || activeUser.user_id;

  try {
    //get the post first to check ownership
    const postResult = await db.query('select * from blogs where blog_id = $1', [req.params.id]);
    
    if (postResult.rows.length === 0) {
      return res.status(404).json({error: 'Post not found'});
    }

    const post = postResult.rows[0];

    //check if the active user is the creator of the post
    if(currentUserId !== post.creator_user_id){
      return res.status(403).json({error: 'You cannot edit a post that is not yours.'});        //if not, return error message
    }

    //update the post in the db with the new title and body & log result to console
    const result = await db.query('update blogs set title = $1, body = $2 where blog_id = $3 RETURNING *', [title, body, req.params.id]);
    console.log(result);    
    res.json({success: true, post: result.rows[0]});                                            //return updated post as JSON

  } catch (err) {
    console.error(err);
    res.status(500).json({error: 'Server error'});
  }
});

//Handles deletion of a post
app.delete('/api/blogs/:id', async (req, res) => {
  const {user_id} = req.body;                                                                   //get user_id from request body
  
  if(!activeUser && !user_id){
    return res.status(401).json({error: 'Not authenticated'});
  }

  const currentUserId = user_id || activeUser.user_id;

  try {
    //get the post with the specified id from db
    const result = await db.query('select * from blogs where blog_id = $1', [req.params.id]);

    //if post exists, store it in a variable    
    if (result.rows.length > 0) {
      const post = result.rows[0];  
      
      //check if the active user is the creator of the post
      if(currentUserId !== post.creator_user_id){
        return res.status(403).json({error: 'You cannot delete a post that is not yours.'});
      }
      
      //delete the post from db & log result to console & return success
      const deletePost = await db.query('delete from blogs where blog_id = $1', [req.params.id]);
      console.log(deletePost);
      res.json({success: true, message: 'Post deleted successfully'});
    } else {
      res.status(404).json({error: 'Post not found'});
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({error: 'Server error'});
  }
});

//handles signout
app.post('/api/logout', (req, res) => {
  activeUser = null;                                                                            //set active user to null        
  res.json({success: true, message: 'Logged out successfully'});                                //return success as JSON
});

//test API route
app.get('/api/test', (req, res) => {
    res.json({message: 'API is working!'});
});

//Starts the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});