
import pool from "../config/database.js";
import fs from "fs";
import path from "path";

const MIGRATIONS_DIR = path.join(
    process.cwd(),
    "src",
    "database",
    "migrations"
);

const HISTORY_FILE = path.join(
    process.cwd(),
    ".shieldx-migrations.json"
);

async function migrate(): Promise<void> {
    const client = await pool.connect();

    try {
        // Prevent two migration processes running simultaneously
        await client.query("BEGIN");

        await client.query(
            "SELECT pg_advisory_xact_lock(728391)"
        );

        // Read previously executed migrations
        let appliedMigrations: string[] = [];

        if (fs.existsSync(HISTORY_FILE)) {
            appliedMigrations = JSON.parse(
                fs.readFileSync(HISTORY_FILE, "utf-8")
            );
        }

        // Read and sort migration files
        const migrationFiles = fs.readdirSync(MIGRATIONS_DIR)
            .filter((file) => /^\d+_.+\.sql$/.test(file))
            .sort();

        if (migrationFiles.length === 0) {
            console.log("No migration files found.");
        }

        for (const file of migrationFiles) {
            if (appliedMigrations.includes(file)) {
                console.log(`Skipping: ${file}`);
                continue;
            }

            console.log(`Applying: ${file}`);

            const sql = fs.readFileSync(
                path.join(MIGRATIONS_DIR, file),
                "utf-8"
            );

            await client.query(sql);

            appliedMigrations.push(file);
        }

        await client.query("COMMIT");

        // Save history only after successful database commit
        fs.writeFileSync(
            HISTORY_FILE,
            JSON.stringify(appliedMigrations, null, 2)
        );

        console.log("--------------------------------");
        console.log("ShieldX migrations completed!");
        console.log("--------------------------------");

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Database migration failed:", error);

        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
}

migrate().catch((error) => {
    console.error("Unexpected migration error:", error);
    process.exitCode = 1;
});
