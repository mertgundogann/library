import express from 'express';
import axios from 'axios';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = 3000;
const db = new pg.Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

db.connect();

//Midleware
app.use(express.urlencoded({extended:true}))
app.use(express.static('public'));
app.set('view engine', 'ejs');

async function getIsbn(bookName){
    const encodedName = encodeURIComponent(bookName);
    const res = await axios.get(`https://openlibrary.org/search.json?title=${encodedName}&fields=isbn`)
    const docs = res.data.docs;
    if (!docs || docs.length === 0) return null;
    
    return docs[0].isbn;
}

async function getImage(){
    const image = await axios.get('https://covers.openlibrary.org/b/isbn/$value-l.jpg')
}

app.get('/',async (req,res)=>{
    try{
    const response = await db.query('SELECT * FROM books'); 
    const books = response.rows;
    res.render('index.ejs',{
        books:books
    })
    }
    catch(err){
        console.log(err);
        res.send("Database error");
    }
    
})


//post

app.post('/add',async (req,res)=>{
  
const {title,note,rating,date,author} = req.body;
if (!title || title.trim() === '') {
    return res.send("Title cannot be empty!");
}
try{
    await db.query("INSERT INTO books(title,notes,rating,read_date,author) VALUES($1,$2,$3,$4,$5)",[title,note,rating,date,author])
    
    res.redirect('/');
}
catch(err){
    if(!title){
        res.send('Please text the title.')
    }
}
})

app.get('/addbook', (req, res) => {
    res.render('partials/addbook');  
});


//delete book

app.post('/delete/:id',async (req,res)=>{
const {id} = req.params;
try{
    await db.query('DELETE FROM books WHERE id = $1',[id])
    res.redirect('/');
}
catch(err){
    console.log('cannot delete')
}
})

//render
app.listen(port,()=>{
    console.log(`${port} is on.`)
})