use diesel::sqlite::SqliteConnection;
use std::sync::Mutex;

pub struct DbState(pub Mutex<SqliteConnection>);
