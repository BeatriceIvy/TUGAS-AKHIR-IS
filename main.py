from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext

app = FastAPI(
    title="FastAPI CRUD + JWT - Stock Barang",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# JWT CONFIGURATION
SECRET_KEY = "rahasia_super_aman_ganti_dengan_key_acak"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# MODEL DATA (id dibuat opsional di body karena sudah ada di URL path)
class Item(BaseModel):
    id: Optional[int] = None
    nama_barang: str
    kategori: str
    stok: int = Field(ge=0)
    harga: float = Field(ge=0)
    deskripsi: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

# SIMULASI DATABASE USER (User: admin | Pass: agung123)
users_db = {
    "admin": {
        "username": "admin",
        "hashed_password": "$2b$12$CIbJ.ODZfx3Q/iimd6jhaOZWTrlcRjfR2ZHGe2GaW1Jkksl2BhOXq",
        "role": "admin",
    }
}

# SIMULASI DATABASE ITEM (Isi 2 dummy data awal biar Front-End enak testing)
items_db = {
    1: {
        "id": 1,
        "nama_barang": "Kopi Arabika Gayo 1kg",
        "kategori": "Bahan Baku",
        "stok": 25,
        "harga": 185000,
        "deskripsi": "Biji kopi roasting medium untuk espresso"
    },
    2: {
        "id": 2,
        "nama_barang": "Susu UHT Full Cream 1L",
        "kategori": "Dairy",
        "stok": 4,
        "harga": 19500,
        "deskripsi": "Stok menipis, segera restock"
    }
}

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token tidak valid atau telah kedaluwarsa.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        role = payload.get("role")
        if not username or not role:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = users_db.get(username)
    if user is None:
        raise credentials_exception
    return user

@app.get("/")
async def root():
    return {"message": "FastAPI CRUD API is running", "authentication": "JWT"}

@app.post("/login")
async def login(request: LoginRequest):
    user = users_db.get(request.username)
    if user is None or not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Username atau password salah")

    access_token = create_access_token({"sub": user["username"], "role": user["role"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {"username": current_user["username"], "role": current_user["role"]}

# CREATE - POST (WAJIB JWT)
@app.post("/items/{item_id}")
async def create_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(get_current_user)
):
    if item_id in items_db:
        raise HTTPException(status_code=409, detail="ID barang sudah terdaftar")
    
    item_data = item.model_dump()
    item_data["id"] = item_id
    items_db[item_id] = item_data
    
    return {
        "message": f"Barang berhasil ditambahkan oleh {current_user['username']}",
        "item": items_db[item_id],
    }

# READ ALL - GET SEMUA BARANG (Untuk Tabel Dashboard)
@app.get("/items")
async def read_all_items():
    return list(items_db.values())

# READ ONE - GET 1 BARANG BY ID (Untuk Muat Data / Form Edit)
@app.get("/items/{item_id}")
async def read_item(item_id: int):
    if item_id not in items_db:
        raise HTTPException(status_code=404, detail="Barang tidak ditemukan")
    return items_db[item_id]

# UPDATE - PUT (WAJIB JWT)
@app.put("/items/{item_id}")
async def update_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(get_current_user)
):
    if item_id not in items_db:
        raise HTTPException(status_code=404, detail="Barang tidak ditemukan")
    
    item_data = item.model_dump()
    item_data["id"] = item_id
    items_db[item_id] = item_data
    
    return {
        "message": f"Barang berhasil diperbarui oleh {current_user['username']}",
        "item": items_db[item_id],
    }

# DELETE (WAJIB JWT)
@app.delete("/items/{item_id}")
async def delete_item(
    item_id: int,
    current_user: dict = Depends(get_current_user)
):
    if item_id not in items_db:
        raise HTTPException(status_code=404, detail="Barang tidak ditemukan")
    
    deleted_item = items_db.pop(item_id)
    return {
        "message": f"Barang berhasil dihapus oleh {current_user['username']}",
        "deleted_item": deleted_item,
    }