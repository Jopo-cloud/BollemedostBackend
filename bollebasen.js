import express from "express";
import mysql from "mysql2";

import dotenv from "dotenv";

dotenv.config();

// import { MongoClient } from "mongodb";

import cors from "cors";
const app = express();
app.use(cors());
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
    database: process.env.MYSQL_DATABASE,
    allowPublicKeyRetrieval: true
});
mysqlConnection.connect((error) => {
    if (error) {
        console.error("MySQL connection failed:", error);
    } else {
        console.log("Connected to MySQL!");
    }
});

app.get("/bollebasen/top3", (req, res) => {

    let category = req.query.category;
    let chooseArea = req.query.area;

    if(category === "ost") {
        category = "Ost_rating"
    }
    else if(category === "kit"){
        category = "KIT_Score"
    }
    else if (category === "bolle"){
        category = "Bolle_rating"
    }
    else if (category === "sødt"){
        category = "Sodt_rating"
    }
    else if (category === "smør"){
        category = "Smor_rating"
    }
    else if (category === "kaffe"){
        category = "Kaffe_rating"
    }
    else {
        category = "BMO_Score"
    }

    const top3sql = `
        SELECT
            Navn as name,
            ${category} AS score
        FROM rating
        WHERE IsNewest = 1
        AND \`By\` = ?
        ORDER BY ${category} DESC
            LIMIT 3
    `;

    mysqlConnection.query(top3sql, [chooseArea], (error, results) => {

        if (error) {
            console.error(error);

            return res.status(500).json({
                error: "Kunne ikke hente query"
            });
        }

        res.json(results);
    });
});


app.get("/bollebasen/bestAtPrice", (req, res) => {
    let chooseArea = req.query.area;
    const bestAtPriceSql = `
    SELECT
        Navn AS name,
        BMO_Score AS score,
        Pris_BMO AS price,
        \`By\` as bynavn
    FROM rating
    WHERE IsNewest = 1
      AND \`By\` = ?
    AND Pris_BMO > 0
`
    // Måske limit 1 til den ovenstående?

    mysqlConnection.query(bestAtPriceSql, [chooseArea], (error, results) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                error: "Kunne ikke hente query"
            })
        }
        res.json(results);
    })
})

app.listen(3000, () => {
    console.log("Server running on port 3000");
});