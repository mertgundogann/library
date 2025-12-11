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


//render
app.listen(port,()=>{
    console.log(`${port} is on.`)
})