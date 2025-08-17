import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

const dbConfig = {
	host: process.env.DB_HOST,
	port: process.env.DB_PORT,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_NAME,
};

async function runMigration() {
	const migrationPath = path.resolve('supabase/migrations/20250817_init_and_sample.sql');
	if (!fs.existsSync(migrationPath)) {
		console.error('❌ Migration file not found:', migrationPath);
		process.exit(1);
	}
	const sql = fs.readFileSync(migrationPath, 'utf8');
	if (!sql.trim()) {
		console.error('❌ Migration file is empty:', migrationPath);
		process.exit(1);
	}
	const pool = await mysql.createPool(dbConfig);
	try {
		const statements = sql.split(';').map(s => s.trim()).filter(Boolean);
		for (const statement of statements) {
			console.log('Running SQL:', statement.slice(0, 80));
			await pool.query(statement);
		}
		console.log('✅ Migration and sample data applied successfully');
		process.exit(0);
	} catch (err) {
		console.error('❌ Migration failed:', err.message);
		console.error('Full error:', err);
		process.exit(1);
	}
}

runMigration();
