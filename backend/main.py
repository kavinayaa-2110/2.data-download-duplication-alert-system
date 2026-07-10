import sqlite3
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

app = FastAPI(title="Data Download Duplication Alert System")

# Enable CORS so the frontend can communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_NAME = "database.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS downloads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT NOT NULL,
            user_name TEXT NOT NULL,
            download_date TEXT NOT NULL,
            file_size_mb REAL NOT NULL,
            is_duplicate INTEGER DEFAULT 0
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# Pydantic Schemas
class DownloadCreate(BaseModel):
    file_name: str
    user_name: str
    file_size_mb: float

class DownloadUpdate(BaseModel):
    file_name: str
    user_name: str
    file_size_mb: float

# Helper function to check duplicates
def check_duplicate(file_name: str, user_name: str) -> bool:
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute(
        "SELECT COUNT(*) FROM downloads WHERE LOWER(file_name) = LOWER(?) AND LOWER(user_name) = LOWER(?)",
        (file_name.strip(), user_name.strip())
    )
    count = cursor.fetchone()[0]
    conn.close()
    return count > 0

# --- API Endpoints ---

@app.post("/api/downloads")
def add_download(download: DownloadCreate):
    # Determine if this entry is a duplicate before inserting
    is_dup = 1 if check_duplicate(download.file_name, download.user_name) else 0
    current_date = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO downloads (file_name, user_name, download_date, file_size_mb, is_duplicate) VALUES (?, ?, ?, ?, ?)",
        (download.file_name.strip(), download.user_name.strip(), current_date, download.file_size_mb, is_dup)
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    
    return {
        "id": new_id, 
        "message": "Download logged successfully", 
        "is_duplicate": bool(is_dup)
    }

@app.get("/api/downloads")
def get_downloads(search: Optional[str] = None):
    conn = sqlite3.connect(DB_NAME)
    # Allows fetching rows as dictionaries
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    if search:
        query = """
            SELECT * FROM downloads 
            WHERE file_name LIKE ? OR user_name LIKE ? OR download_date LIKE ?
            ORDER BY id DESC
        """
        search_param = f"%{search}%"
        cursor.execute(query, (search_param, search_param, search_param))
    else:
        cursor.execute("SELECT * FROM downloads ORDER BY id DESC")
        
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.put("/api/downloads/{download_id}")
def update_download(download_id: int, download: DownloadUpdate):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Verify existence
    cursor.execute("SELECT id FROM downloads WHERE id = ?", (download_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Record not found")
        
    # Re-evaluate duplication status based on new updates (excluding current record from check)
    cursor.execute(
        "SELECT COUNT(*) FROM downloads WHERE LOWER(file_name) = LOWER(?) AND LOWER(user_name) = LOWER(?) AND id != ?",
        (download.file_name.strip(), download.user_name.strip(), download_id)
    )
    is_dup = 1 if cursor.fetchone()[0] > 0 else 0
    
    cursor.execute(
        "UPDATE downloads SET file_name = ?, user_name = ?, file_size_mb = ?, is_duplicate = ? WHERE id = ?",
        (download.file_name.strip(), download.user_name.strip(), download.file_size_mb, is_dup, download_id)
    )
    conn.commit()
    conn.close()
    return {"message": "Record updated successfully", "is_duplicate": bool(is_dup)}

@app.delete("/api/downloads/{download_id}")
def delete_download(download_id: int):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM downloads WHERE id = ?", (download_id,))
    conn.commit()
    conn.close()
    return {"message": "Record deleted successfully"}

@app.get("/api/dashboard/stats")
def get_stats():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM downloads")
    total_downloads = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(DISTINCT(LOWER(file_name))) FROM downloads")
    unique_files = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM downloads WHERE is_duplicate = 1")
    duplicate_downloads = cursor.fetchone()[0]
    
    conn.close()
    
    return {
        "total_downloads": total_downloads,
        "unique_files": unique_files,
        "duplicate_downloads": duplicate_downloads
    }