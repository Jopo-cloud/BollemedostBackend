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
    database: process.env.MYSQL_DATABASE
});
mysqlConnection.connect((error) => {
    if (error) {
        console.error("MySQL connection failed:", error);
    } else {
        console.log("Connected to MySQL!");
    }
});

app.get("/bollebasen/bestBMO?category=bmo", (req, res) => {

    const bestBMO = `
        SELECT
            Navn AS nameOfPlace,
            BMO_Score AS bestBMOScore
        FROM rating
        WHERE IsNewest = 1
        ORDER BY BMO_Score DESC
            LIMIT 5
    `;

    mysqlConnection.query(bestBMO, (error, results) => {

        if (error) {
            console.error(error);

            return res.status(500).json({
                error: "Kunne ikke hente dashboard-statistik"
            });
        }

        res.json(results);
    });
});


app.listen(3000, () => {
    console.log("Server running on port 3000");
});