import os
import shutil
from datetime import datetime
from typing import List
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "./uploaded_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".html", ".csv", ".xlsx", ".txt"}

# In-memory store for saved queries per file
saved_queries = {}

@app.get("/")
def home():
    return {"message": "Backend is running!"}


@app.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    """Handles multiple file uploads and saves them to local disk."""
    
    # 1. Validate extension of ALL incoming files
    for file in files:
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Please choose files from .pdf, .docx, .html, .csv, .xlsx, .txt format only"
            )

    # 2. Save valid files
    uploaded_records = []
    for file in files:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        uploaded_records.append({"name": file.filename})

    return {
        "message": f"Successfully uploaded {len(files)} file(s)",
        "files": uploaded_records
    }


@app.get("/files")
def get_files():
    """Scans the physical uploaded_files folder on disk and returns all files."""
    file_list = []
    
    if os.path.exists(UPLOAD_DIR):
        # Scan all physical files in the folder
        filenames = os.listdir(UPLOAD_DIR)
        
        for idx, filename in enumerate(filenames, start=1):
            file_path = os.path.join(UPLOAD_DIR, filename)
            
            # Skip directories if any, process files only
            if os.path.isfile(file_path):
                # Get actual file creation/modified timestamp from disk
                mtime = os.path.getmtime(file_path)
                formatted_date = datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M")
                
                # Fetch query if saved previously, else default
                query = saved_queries.get(filename, "No query saved yet")

                file_list.append({
                    "id": idx,
                    "name": filename,
                    "date": formatted_date,
                    "lastQuery": query
                })
                
    return file_list