import os
from datetime import datetime
from typing import List
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Fix Path: Always creates 'uploaded_files' in the exact same folder as main.py
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploaded_files")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".html", ".csv", ".xlsx", ".txt"}

saved_queries = {}

@app.get("/")
def home():
    return {"message": "Backend is running!"}


@app.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    """Handles multiple file uploads and saves them to local disk."""
    
    # 1. Validate file extension
    for file in files:
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid format for '{file.filename}'. Only .pdf, .docx, .html, .csv, .xlsx, .txt allowed."
            )

    # 2. Save valid files
    uploaded_records = []
    for file in files:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        
        # Read contents asynchronously and write to disk
        contents = await file.read()
        with open(file_path, "wb") as buffer:
            buffer.write(contents)

        uploaded_records.append({"name": file.filename})

    return {
        "message": f"Successfully uploaded {len(files)} file(s)",
        "files": uploaded_records
    }


@app.get("/files")
def get_files():
    """Scans physical uploaded_files folder on disk and returns all files."""
    file_list = []
    
    if os.path.exists(UPLOAD_DIR):
        filenames = os.listdir(UPLOAD_DIR)
        
        for idx, filename in enumerate(filenames, start=1):
            file_path = os.path.join(UPLOAD_DIR, filename)
            
            if os.path.isfile(file_path):
                mtime = os.path.getmtime(file_path)
                formatted_date = datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M")
                query = saved_queries.get(filename, "No query saved yet")

                file_list.append({
                    "id": idx,
                    "name": filename,
                    "date": formatted_date,
                    "lastQuery": query
                })
                
    return file_list