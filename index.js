let express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const { DATABASE_STRING } = process.env;

// we create an express ap
let app = express();
app.use(
  cors({
    origin: "https://capstone-project-starlight-rhythm.vercel.app",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

// we tell the express app that frontend will send the json data
app.use(express.json());

const pool = new Pool({
  connectionString: DATABASE_STRING,
  ssl: {
    require: true,
  },
});

// we want to test the connection by checking the database version

async function getPostgresVersion() {
  const connection = await pool.connect();
  try {
    const result = await connection.query("SELECT version()");
    console.log(result.rows[0]);
  } catch (error) {
    console.log(error);
  } finally {
    connection.release();
  }
}

getPostgresVersion();

app.post("/signup", async (req, res) => {
  const connection = await pool.connect();
  const { email, id } = req.body;

  // we want to check the email is already exist in the database
  const SQLToCheckGmail = "SELECT * FROM capusers WHERE email = $1";
  try {
    const result = await connection.query(SQLToCheckGmail, [email]);
    // if there are data in the result.rows, it means the email is already exist
    if (result.rows.length > 0) {
      res.status(400).json({ error: "Email already exist" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database Error" });
  }

  const SQL = "INSERT INTO capusers (email, id) VALUES ($1, $2) RETURNING *";

  try {
    const result = await connection.query(SQL, [email, id]);
    res.json(result.rows[0]);
  } catch {
    console.error(error);
    res.status(500).json({ error: "Database Error" });
  } finally {
    connection.release();
  }
});

app.get("/playlist/user/:id", async (req, res) => {
  const playlist_id = req.params.id;
  const connection = await pool.connect();
  const SQL =
    "SELECT id, title, description, image FROM capplaylist WHERE user_id = $1"; //WHERE id = 1 (if specific)

  try {
    const result = await connection.query(SQL, [playlist_id]); // $1 = toy_id// if theres $2 and name then 2$ = name
    res.json(result.rows);
  } catch {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  } finally {
    connection.release();
  }
});

app.post("/playlist", async (req, res) => {
  const connection = await pool.connect();

  const { title, description, image, user_id } = req.body;
  const SQL =
    "INSERT INTO capplaylist (title, description, image, user_id) VALUES ($1, $2, $3, $4) RETURNING *";

  try {
    const result = await connection.query(SQL, [
      title,
      description,
      image,
      user_id,
    ]); // $1 = toy_id// if theres $2 and name then $2 = name
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  } finally {
    connection.release();
  }
});

// We want to update the data of a post
app.put("/playlist", async (req, res) => {
  const connection = await pool.connect();
  const { title, description, post_id } = req.body; // We are modifying a post based on it's ID, so lets rename that last one
  const SQL =
    "UPDATE capplaylist SET title = $1, description = $2 WHERE id = $3 RETURNING * ";
  // Yes, in that case, we can modify the query. The query is suppoed to be like:
  // UPDATE bootposts SET title = "new title", content = "new content" WHERE id = 1 RETURNING *
  // we first write our above command in our sql editor in our neon console. Is it working? You can check this first.

  // If its working then we just replace the values with our placeholders!
  // UPDATE bootposts SET title = $1, content = $2 WHERE id = $3 RETURNING *
  try {
    const result = await connection.query(SQL, [title, description, post_id]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  } finally {
    connection.release();
  }
});

// We want to update the data of a post
app.put("/playlistImage", async (req, res) => {
  const connection = await pool.connect();
  const { image, post_id } = req.body; // We are modifying a post based on it's ID, so lets rename that last one
  const SQL = "UPDATE capplaylist SET image = $1 WHERE id = $2 RETURNING * ";
  // Yes, in that case, we can modify the query. The query is suppoed to be like:
  // UPDATE bootposts SET title = "new title", content = "new content" WHERE id = 1 RETURNING *
  // we first write our above command in our sql editor in our neon console. Is it working? You can check this first.

  // If its working then we just replace the values with our placeholders!
  // UPDATE bootposts SET title = $1, content = $2 WHERE id = $3 RETURNING *
  try {
    console.log(image, post_id);
    const result = await connection.query(SQL, [image, post_id]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  } finally {
    connection.release();
  }
});

app.delete("/playlist/:id", async (req, res) => {
  const post_id = req.params.id;
  const connection = await pool.connect();
  const SQL = "DELETE FROM capplaylist WHERE id = $1"; //WHERE id = 1 (if specific)

  try {
    const result = await connection.query(SQL, [post_id]); // $1 = toy_id// if theres $2 and name then 2$ = name
    res.json(result.rows[0]);
  } catch {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  } finally {
    connection.release();
  }
});

// we want to listen the incoming request from the frontend
app.listen(3000, () => {
  console.log("Listening and running");
});
