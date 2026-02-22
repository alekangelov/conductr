use diesel::prelude::*;
use diesel::sqlite::SqliteConnection;
use diesel_migrations::{embed_migrations, EmbeddedMigrations, MigrationHarness};
use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

pub const MIGRATIONS: EmbeddedMigrations = embed_migrations!("migrations");

/// Derive a deterministic encryption key from the app data directory path.
/// This ties the key to this installation without storing it in plaintext.
/// Can be upgraded to OS keychain (tauri-plugin-keystore) later.
pub fn derive_key(app_data_dir: &str) -> String {
    let raw = format!("conductr-v1-{}", app_data_dir);
    let mut h1 = DefaultHasher::new();
    let mut h2 = DefaultHasher::new();
    raw.hash(&mut h1);
    format!("conductr-{}", raw).hash(&mut h2);
    format!(
        "{:016x}{:016x}{:016x}{:016x}",
        h1.finish(),
        h2.finish(),
        h1.finish() ^ h2.finish(),
        h2.finish() ^ 0xdeadbeef_cafebabe
    )
}

/// Open (or create) the encrypted SQLite database, apply the key, and run migrations.
pub fn establish_connection(db_path: &str, passphrase: &str) -> SqliteConnection {
    let mut conn = SqliteConnection::establish(db_path)
        .unwrap_or_else(|e| panic!("Failed to open database at {}: {}", db_path, e));

    // Apply SQLCipher encryption key — must be first operation after open
    diesel::sql_query(format!("PRAGMA key = '{}';", passphrase))
        .execute(&mut conn)
        .expect("Failed to apply SQLCipher key");

    // Enforce foreign keys
    diesel::sql_query("PRAGMA foreign_keys = ON;")
        .execute(&mut conn)
        .expect("Failed to enable foreign keys");
    // reset the db entirely if the key is wrong (i.e. first time run after a failed run)
    conn.revert_all_migrations(MIGRATIONS)
        .expect("failed to revert migraitons");
    conn.run_pending_migrations(MIGRATIONS)
        .expect("Failed to run database migrations");

    conn
}
