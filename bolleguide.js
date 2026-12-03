import express from "express";
import mysql from "mysql2";


import dotenv from "dotenv";

dotenv.config();


// import { MongoClient } from "mongodb";


const app = express();
app.use(express.json());

// MongoDB connection
/*
const mongoClient = new MongoClient(process.env.MONGODB_URI);
await mongoClient.connect();
const mongoDB = mongoClient.db(process.env.MONGODB_DATABASE);
*/
// MySQL connection
const mysqlConnection = mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE
});
mysqlConnection.connect((error) => {
    if (error) {
        console.error("MySQL connection failed:", error);
    } else {
        console.log("Connected to MySQL!");
    }
});


// viser alle fremtidige lokationer
app.get("/fremtidigLokation", (req, res) => {
    mysqlConnection.query("SELECT * FROM fremtidig_lokation", (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("error")
        }
       res.json(result);
    })
})


// Registrer en stemme

app.post("/fremtidigLokation/vote", (req, res) => {
    const lokationId = req.body.lokation_id

    mysqlConnection.query("insert into voting (lokation_id) VALUES (?)",
        [lokationId],
        (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Vote could not be added");
        }
        res.status(201).send("Vote voted!");
        });
});

// Viser en oversigt over antal stemmer pr. cafe
app.get("/fremtidigLokation/votingNavn", (req, res) => {
   const by_navn = req.query.by_navn

    mysqlConnection.query(`SELECT navn, count(voting_id) AS antal_stemmer 
                           FROM fremtidig_lokation
                           LEFT JOIN voting
                           ON fremtidig_lokation.lokation_id = voting.lokation_id
                           WHERE by_navn=?
                           GROUP BY fremtidig_lokation.lokation_id, navn
                           ORDER BY antal_stemmer DESC`,[by_navn],
        (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("error")
        }
        res.json(result);
    })
})










app.listen(3000, () => {
    console.log("Server running on port 3000");
});