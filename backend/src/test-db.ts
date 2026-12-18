
import dotenv from "dotenv";
import pool from "./config/database.js";

dotenv.config();

async function testDatabase() {
  try {
    const result = await pool.query(
      "SELECT NOW() AS current_time, version() AS database_version"
    );

    console.log("================================");
    console.log("ShieldX Database Connected!");
    console.log("================================");
    console.log("Connection time:", result.rows[0].current_time);
    console.log("Database:", result.rows[0].database_version);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await pool.end();
  }
}

testDatabase();
