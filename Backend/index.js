const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());   
app.use(express.urlencoded({extended:true}));

const connection = mysql.createConnection({
    host:'localhost',
    user:'root',
    password:'Venu@2005',
    database:'myDiary'
});

connection.connect((err)=>{
    if(err){
        console.error('Error connecting to the database:',err);
        return;
    }
    console.log('Connected to the MySQL database!');
});

app.get('/',(req,res)=>{
    console.log(req);
    res.status(200).json({message:'sucessful'})
})

app.post('/registerUser' ,async (req,res)=>{
//    console.log(req.body);
   const{email,password} = req.body;
   try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        // res.status(200).send('Registration successful.')
        console.log("Hashed Password: ", hashedPassword)
        connection.query(`insert into Users(EmailID,HashedPassword) values('${email}','${hashedPassword}')`,
            (err, results) => {
            if (err) {
                console.error(err);
               return res.status(500).send('Database error')
            }
            return res.status(200).send('Registration successful')
        });
    } catch (err) {
        console.error(err);
        return res.status(500).send('Error while hashing password');
    }
//    res.status(200).json({message:'user Registered'})
});

app.post('/userLogin' ,async(req,res)=>{
//   console.log("User Logged in:",req.body);
  const {email,password}=req.body;
//   let hashedPassword = "$2b$10$4yt8OKjtM7CY1XOEX9P5wWXBDlvwbDleB5aqp0YUnL6OqG"
let hashedPassword = ''; 
let userID = '';
connection.query(`select ID,HashedPassword from Users where EmailID ='${email}'`,async(err,result)=>{
    if(err){
        req.status(500);
        return
    }
    if(result.length===0){
        return res.status(404).send("User not found")
    }
    // console.log("line 63:",result);
    hashedPassword = result[0].HashedPassword;
    userID = result[0].ID;
    let response = await bcrypt.compare(password,hashedPassword)
    console.log("line 68",response);
    if(response){
        res.status(200).json({userID:userID});
        return
    }
    else{
        res.status(401).send("wrong password")
        return
    }
})
//   console.log("Is same?",response);
//   res.send(200).send("Matched")
})

app.post('/newPost', async (req,res)=>{
    const{ postTitle, postDescription,userID}= req.body;
    connection.query(`INSERT INTO Posts (userID, postTitle, postDescription) values(${userID},"${postTitle}","${postDescription}");`,async(err,response)=>{
        if(err){
        res.status(500);
        return
       }
       res.status(200)
    })
    console.log("New Post:",req.body)
})

app.get('/getMyposts', async (req,res)=>{
    const {userID} = req.query;
    if(!userID){
        return res.status(400).send("UserID required");
    }
 connection.query(`select * from Posts where UserID =${req.query.userID}`,(err,result)=>{
    if(err){
        res.status(500)
    }
    res.status(200).json(result);
 })
})

app.get('/getSinglePost', (req, res) => {

    const { id } = req.query;

    connection.query(
        "SELECT * FROM Posts WHERE ID = ?",
        [id],
        (err, result) => {

            if (err) {
                return res.status(500).send("Database error");
            }

            if (result.length === 0) {
                return res.status(404).send("Post not found");
            }

            return res.status(200).json(result[0]);
        }
    );
});
app.listen(3000,()=>{
    console.log('server started on port 3000!')
})