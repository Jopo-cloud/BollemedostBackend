// ========================
// IMPORTS
// ========================

import express from "express";
import mysql from "mysql2";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ========================
// DATABASE CONNECTION
// ========================

const mysqlConnection = mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    allowPublicKeyRetrieval: true
});

mysqlConnection.connect((error) => {
    if (error) {
        console.error(error);
    } else {
        console.log("Connected to MySQL!");
    }
});

// ========================
// BOLLEGUIDE
// ========================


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
app.get("/fremtidigLokation/votingByNavn", (req, res) => {
    const by_navn = req.query.by_navn

    mysqlConnection.query(`SELECT fremtidig_lokation.lokation_id,navn, count(voting_id) AS antal_stemmer 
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

app.get("/fremtidigLokation/votingOmraade", (req, res) => {
    const omraade = req.query.omraade;

    mysqlConnection.query(`SELECT  fremtidig_lokation.lokation_id,navn, count(voting_id) AS antal_stemmer
                           FROM fremtidig_lokation
                                    LEFT JOIN voting
                                              ON fremtidig_lokation.lokation_id = voting.lokation_id
                           WHERE omraade=?
                           GROUP BY fremtidig_lokation.lokation_id, navn
                           ORDER BY antal_stemmer DESC`, [omraade],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).send("error");
            }
            res.json(result);
        })
})

// her kan man sorter efter omraade
app.get("/fremtidigLokation/valgtOmraade", (req, res) => {
    const valgtOmraade = req.query.omraade;

    mysqlConnection.query(`SELECT * FROM fremtidig_lokation WHERE omraade=?`,
        [valgtOmraade],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).send("error");
            }
            res.json(result);
        })
})

// Bedste bmo score
app.get("/bmo", (req, res) => {
    mysqlConnection.query(
        `SELECT Navn, \`By\`, BMO_Score
    FROM (
        SELECT Navn,\`By\`, BMO_Score,
        RANK() OVER (ORDER BY BMO_Score DESC) AS placering
    FROM Rating) AS rangeret
    WHERE placering = 1
    limit 1`,
        (error, results) => {
            if (error) {
                console.error(error);
                res.status(500).send("fejl");
            } else {
                res.json(results);
            }
        }
    );
});


//Bedste smør

app.get("/topSmor", (req, res) => {
    mysqlConnection.query(
        `SELECT Navn, \`By\`, Smor_rating
    FROM (
        SELECT Navn,\`By\`, Smor_rating,
        RANK() OVER (ORDER BY Smor_rating DESC) AS placering
    FROM Rating) AS rangeret
    WHERE placering = 1
    limit 1`,
        (error, results) => {
            if (error) {
                console.error(error);
                res.status(500).send("fejl");
            } else {
                res.json(results);
            }
        }
    );
});

//Bedste ost
app.get("/topOst", (req, res) => {
    mysqlConnection.query(
        `SELECT Navn, \`By\`, Ost_rating
    FROM (
        SELECT Navn,\`By\`, Ost_rating,
        RANK() OVER (ORDER BY Ost_rating DESC) AS placering
    FROM Rating) AS rangeret
    WHERE placering = 1
    limit 1`,
        (error, results) => {
            if (error) {
                console.error(error);
                res.status(500).send("fejl");
            } else {
                res.json(results);
            }
        }
    );
});

//Bedste kaffe
app.get("/topKaffe", (req, res) => {
    mysqlConnection.query(
        `SELECT Navn, \`By\`, Kaffe_rating 
    FROM (
        SELECT Navn,\`By\`, Kaffe_rating, 
        RANK() OVER (ORDER BY Kaffe_rating DESC) AS placering
    FROM Rating) AS rangeret
    WHERE placering = 1
    limit 1`,
        (error, results) => {
            if (error) {
                console.error(error);
                res.status(500).send("fejl");
            } else {
                res.json(results);
            }
        }
    );
});

// Bedste Sødesag
app.get("/topSode", (req, res) => {
    mysqlConnection.query(
        `SELECT Navn, \`By\`, sodt_rating
    FROM (
        SELECT Navn,\`By\`, sodt_rating,
        RANK() OVER (ORDER BY sodt_rating DESC) AS placering
    FROM Rating) AS rangeret
    WHERE placering = 1
    limit 1`,
        (error, results) => {
            if (error) {
                console.error(error);
                res.status(500).send("fejl");
            } else {
                res.json(results);
            }
        }
    );
});
// Bedste Kit Score
app.get("/topKitScore", (req, res) => {
    mysqlConnection.query(
        `SELECT Navn, \`By\`, KIT_score
    FROM (
        SELECT Navn,\`By\`, KIT_score,
        RANK() OVER (ORDER BY KIT_score DESC) AS placering
    FROM Rating) AS rangeret
    WHERE placering = 1
    limit 1`,
        (error, results) => {
            if (error) {
                console.error(error);
                res.status(500).send("fejl");
            } else {
                res.json(results);
            }
        }
    );
});



// ========================
// Bollebasen
// ========================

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



// ========================
// SERVER START
// ========================

app.listen(3000, () => {
    console.log("Server running on port 3000");
});