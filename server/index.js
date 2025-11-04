//This imports express, body parser, and uniqid modules for project
import express from 'express';
import bodyParser from 'body-parser';
import pkg from 'pg';
import cors from 'cors';
const { Client } = pkg;

//Constant Values for the app to work. Categories is not used as I got lazy
const app = express();
const PORT = 3000;

//creates the instance of the express app and sets up middleware
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

//configure the db connection
const db = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'BlogDB',
  password: '1234',
  port: 5432
});

//connect to db
db.connect();

// user object when user logs in
let activeUser = null;      

//Routes for the app
//Home route to display all posts
app.get('/home', async (req, res) => {
  try{
    const result = await db.query('select * from blogs');       //get all posts from db
    console.log(result.rows);                                   //log posts to console for debugging         
    res.render('index.ejs', { posts: result.rows.reverse() });  //render all posts to index.ejs, the home page

  } catch (err) {
    console.error(err);                                         //log any errors to console           
  }
});

//Route to landing page
app.get('/', (req, res) => {
  res.render('home.ejs');                                       //home.ejs is the landing page, index.ejs is the home page after login    
});

//Route to handle new post submissions
app.post('/submit', async (req, res) => {
  
  const {userInput, title} = req.body;                          //itemize user input from the request body        

  if(userInput && userInput.trim() !== ''
     && title && title.trim() !== '') {                        //check if user input is not empty


    //insert new post into db & log result to console
    const result = await db.query('insert into blogs (creator_name, creator_user_id, title, body) values ($1, $2, $3, $4)', [activeUser.name, activeUser.user_id, title, userInput]);
    console.log(result);

  }
  //return to home page after submission
  res.redirect('/home');
});

//Routes to edit post and render the edit form
app.get('/edit/:uid', async (req, res) => {
  console.log(req.params.uid);                                                                //log the uid parameter for debugging    
  const result = await db.query('select * from blogs where blog_id = $1', [req.params.uid]);  //get the post with the specified uid from db
  //determine if post exists
  if (result.rows.length > 0) {
    const post = result.rows[0];                                                              //if post exists, store it in a variable      

    //check if the active user is the creator of the post
    if(activeUser.user_id !== result.rows[0].creator_user_id){
      return res.send('You cannot edit a post that is not yours.');                           //if not, send error message
    }else{
      
      console.log(post);                                                                      //log the post for debugging        
      res.render('edit.ejs', { post });                                                       //render the edit.ejs page with the post data
  }
    
  } else{
    return res.redirect('/');                                                                 //if post does not exist, redirect to home page
  }
});

//Handles the editting of a post
app.post('/edit/:uid', async (req, res) => {
  //update the post in the db with the new title and body & log result to console
  const result = await db.query('update blogs set title = $1, body = $2 where blog_id = $3', [req.body.title, req.body.userInput, req.params.uid ]);
  console.log(result);    
  //return to home page after editing
  res.redirect('/home');
});

//Handles deletion of a post
app.get('/delete/:uid', async (req, res) => {
  //get the post with the specified uid from db
  const result = await db.query('select * from blogs where blog_id = $1', [req.params.uid]);

  //if post exists, store it in a variable    
  if (result.rows.length > 0) {
    const post = result.rows[0];  
    
    //check if the active user is the creator of the post
    if(activeUser.user_id !== result.rows[0].creator_user_id){
      return res.send('You cannot delete a post that is not yours.');
    }else{
      
      //delete the post from db & log result to console & redirect to home page
      const deletePost = await db.query('delete from blogs where blog_id = $1', [req.params.uid]);
      console.log(deletePost);
      res.redirect('/home');
    }
  }
});

//handles registration page
app.get('/register', async (req, res) => {
  res.render('register.ejs');                           //render the register.ejs page
});

//route to handle registration status form submission
app.post('/registerCred', async (req, res) => {
  const user_id = req.body.userName.trim();             //trim whitespace from user input
  const password = req.body.password.trim();            //trim whitespace from user input
  const name = req.body.realName.trim();                //trim whitespace from user input

  try{

    //get user from db with the specified user_id
    const findUser = await db.query('Select * from users where user_id = $1', [user_id]);

    //determine if user already exists, if so let user know, else insert new user into db
    if(findUser.rows.length > 0){
      console.log("User already exists");
      res.render('registerStatus.ejs', {result: "User already exists."});
    }else{
      const result = await db.query('Insert into users (user_id, password, name) values ($1, $2, $3)', [user_id,password, name]);
      console.log(result);
      res.render('registerStatus.ejs', {result: "registration successful."});
    }
  }catch(err){
    console.error(err);
  }
  
});

//route to go to login page
app.get('/login', (req, res) => {
  res.render('login.ejs');
});

//handles login page
app.post('/loginCred', async (req, res) => {
  const username = req.body.userName.trim();    //trim whitespace from user input
  const password = req.body.password.trim();    //trim whitespace from user input

  //get user from db with the specified user_id and password
  try{
    const result = await db.query('Select * from users where user_id = $1 and password = $2', [username, password]);
    
    //determine if user exists and if password is correct
    if(result.rows.length > 0){
      const user = result.rows[0];
      if(user.password === password){

        activeUser = user;                //set the active user object to the logged in user
        console.log(activeUser);          //log the active user for debugging
        console.log("Login Successful");  //log success
        res.redirect('/home');            //redirect to home page

      } else{

        console.log("Incorrect Password");                                  //log incorrect password  
        res.render('registerStatus.ejs', {result: "Incorrect Password."});  //render registerStatus.ejs with incorrect password message

      }
    } else{

      console.log("User not found");                                        //log user not found     
      res.render('registerStatus.ejs', {result: "User not found."});        //render registerStatus.ejs with user not found message

    }
  }catch(err){

    console.error(err);                                                     //log any errors to console         

  }
});

//handles signout
app.post('/Signout', (req, res) => {
  activeUser = null;                                                        //set active user to null        
  res.redirect('/');                                                        //redirect to landing page   
});


//Starts the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});