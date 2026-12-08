from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime, timedelta, timezone
from collections import defaultdict
from jose import JWTError, jwt
from passlib.context import CryptContext

app = FastAPI(
    title="KALA — Coffee & Moments API",
    description="Every Moment Matters. Backend FastAPI + JWT untuk KALA Coffee Shop.",
    version="1.1.0"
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
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# ==================== MODELS ====================
class Item(BaseModel):
    id: Optional[int] = None
    nama_barang: str
    kategori: str  # Signature, Coffee, Non-Coffee, Pastry
    stok: int = Field(ge=0)
    harga: float = Field(ge=0)
    deskripsi: Optional[str] = None
    gambar_url: Optional[str] = None
    is_signature: bool = False

class LoginRequest(BaseModel):
    username: str
    password: str

class RegisterRequest(BaseModel):
    username: str = Field(min_length=3)
    password: str = Field(min_length=4)

class OrderItemRequest(BaseModel):
    item_id: int
    jumlah: int = Field(gt=0)

class OrderCreateRequest(BaseModel):
    nama_pemesan: str = Field(min_length=1)
    tipe_pesanan: Literal["Dine-in", "Takeaway"] = "Dine-in"
    nomor_meja: Optional[str] = "-"
    catatan: Optional[str] = ""
    items: List[OrderItemRequest]

class OrderStatusUpdate(BaseModel):
    status: Literal["Menunggu", "Diproses", "Selesai", "Dibatalkan"]

# ==================== SIMULASI DATABASE ====================
# Akun default -> Admin: admin / agung123 | User: pelanggan / agung123
users_db = {
    "admin": {
        "username": "admin",
        "hashed_password": "$2b$12$LFstCw/gPnUEhRKFKnBL.eL4He7cwoUGyryjhehwvdE7sBy.Aao92",
        "role": "admin",
    },
    "pelanggan": {
        "username": "pelanggan",
        "hashed_password": "$2b$12$LFstCw/gPnUEhRKFKnBL.eL4He7cwoUGyryjhehwvdE7sBy.Aao92",
        "role": "user",
    }
}

# Menu Awal KALA — Coffee & Moments
items_db = {
    1: {
        "id": 1,
        "nama_barang": "Kala Signature Aren",
        "kategori": "Signature",
        "stok": 25,
        "harga": 26000,
        "deskripsi": "House blend espresso KALA dengan gula aren organik dan susu creamy lembut.",
        "gambar_url": "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80",
        "is_signature": True
    },
    2: {
        "id": 2,
        "nama_barang": "Roasted Caramel Macchiato",
        "kategori": "Signature",
        "stok": 20,
        "harga": 30000,
        "deskripsi": "Espresso dengan susu steamed lembut dan saus karamel panggang buatan sendiri.",
        "gambar_url": "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80",
        "is_signature": True
    },
    3: {
        "id": 3,
        "nama_barang": "Iced Gayo Americano",
        "kategori": "Coffee",
        "stok": 30,
        "harga": 22000,
        "deskripsi": "Double shot espresso Arabika Gayo dengan karakter bersih dan menyegarkan.",
        "gambar_url": "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80",
        "is_signature": False
    },
    4: {
        "id": 4,
        "nama_barang": "Uji Matcha Oat Latte",
        "kategori": "Non-Coffee",
        "stok": 18,
        "harga": 32000,
        "deskripsi": "Pure Uji matcha ceremonial dipadukan dengan susu oat yang hangat dan lembut.",
        "gambar_url": "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80",
        "is_signature": True
    },
    5: {
        "id": 5,
        "nama_barang": "Artisan Butter Croissant",
        "kategori": "Pastry",
        "stok": 12,
        "harga": 24000,
        "deskripsi": "Croissant renyah panggang harian dengan mentega Prancis yang harum.",
        "gambar_url": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
        "is_signature": False
    },
    6: {
        "id": 6,
        "nama_barang": "Warm Almond Financier",
        "kategori": "Pastry",
        "stok": 15,
        "harga": 22000,
        "deskripsi": "Kue panggang klasik dengan aroma brown butter dan taburan kacang almond.",
        "gambar_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
        "is_signature": False
    }
}

orders_db = {}

# ==================== AUTH HELPERS ====================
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

def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akses ditolak. Fitur ini khusus Admin."
        )
    return current_user

# ==================== ENDPOINTS AUTH ====================
@app.get("/")
async def root():
    return {
        "brand": "KALA — Coffee & Moments",
        "tagline": "Every Moment Matters.",
        "status": "running",
        "authentication": "JWT"
    }

@app.post("/register", status_code=status.HTTP_201_CREATED)
async def register(request: RegisterRequest):
    username_clean = request.username.strip().lower()
    if username_clean in users_db:
        raise HTTPException(status_code=409, detail="Username sudah digunakan")

    users_db[username_clean] = {
        "username": username_clean,
        "hashed_password": pwd_context.hash(request.password),
        "role": "user"
    }
    return {"message": "Registrasi berhasil, silakan login", "username": username_clean}

@app.post("/login")
async def login(request: LoginRequest):
    user = users_db.get(request.username.strip().lower())
    if user is None or not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Username atau password salah")

    access_token = create_access_token({"sub": user["username"], "role": user["role"]})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "username": user["username"],
        "role": user["role"]
    }

@app.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {"username": current_user["username"], "role": current_user["role"]}

# ==================== ENDPOINTS MENU (/items) ====================
@app.get("/items")
async def read_all_items(kategori: Optional[str] = None):
    items = list(items_db.values())
    if kategori and kategori.lower() != "semua":
        items = [i for i in items if i["kategori"].lower() == kategori.lower()]
    return items

@app.get("/items/{item_id}")
async def read_item(item_id: int):
    if item_id not in items_db:
        raise HTTPException(status_code=404, detail="Menu tidak ditemukan")
    return items_db[item_id]

@app.post("/items", status_code=status.HTTP_201_CREATED)
async def create_item_auto_id(
    item: Item,
    current_user: dict = Depends(require_admin)
):
    new_id = max(items_db.keys(), default=0) + 1
    item_data = item.model_dump()
    item_data["id"] = new_id
    items_db[new_id] = item_data

    return {
        "message": f"Menu berhasil ditambahkan oleh {current_user['username']}",
        "item": items_db[new_id],
    }

@app.post("/items/{item_id}", status_code=status.HTTP_201_CREATED)
async def create_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(require_admin)
):
    if item_id in items_db:
        raise HTTPException(status_code=409, detail="ID menu sudah terdaftar")

    item_data = item.model_dump()
    item_data["id"] = item_id
    items_db[item_id] = item_data

    return {
        "message": f"Menu berhasil ditambahkan oleh {current_user['username']}",
        "item": items_db[item_id],
    }

@app.put("/items/{item_id}")
async def update_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(require_admin)
):
    if item_id not in items_db:
        raise HTTPException(status_code=404, detail="Menu tidak ditemukan")

    item_data = item.model_dump()
    item_data["id"] = item_id
    items_db[item_id] = item_data

    return {
        "message": f"Menu berhasil diperbarui oleh {current_user['username']}",
        "item": items_db[item_id],
    }

@app.delete("/items/{item_id}")
async def delete_item(
    item_id: int,
    current_user: dict = Depends(require_admin)
):
    if item_id not in items_db:
        raise HTTPException(status_code=404, detail="Menu tidak ditemukan")

    deleted_item = items_db.pop(item_id)
    return {
        "message": f"Menu berhasil dihapus oleh {current_user['username']}",
        "deleted_item": deleted_item,
    }

# ==================== ENDPOINTS PESANAN (/orders) ====================
@app.post("/orders", status_code=status.HTTP_201_CREATED)
async def create_order(
    order: OrderCreateRequest,
    current_user: dict = Depends(get_current_user)
):
    if not order.items:
        raise HTTPException(status_code=400, detail="Keranjang pesanan masih kosong")

    # Gabungkan kuantitas jika ada item_id duplikat dalam satu request
    aggregated_qty = defaultdict(int)
    for req_item in order.items:
        aggregated_qty[req_item.item_id] += req_item.jumlah

    # 1. Validasi ketersediaan menu dan stok
    for item_id, total_qty in aggregated_qty.items():
        if item_id not in items_db:
            raise HTTPException(status_code=404, detail=f"Menu ID {item_id} tidak ditemukan")
        menu = items_db[item_id]
        if menu["stok"] < total_qty:
            raise HTTPException(
                status_code=400,
                detail=f"Stok '{menu['nama_barang']}' tidak mencukupi (sisa {menu['stok']})"
            )

    # 2. Kurangi stok & hitung total harga
    detail_items = []
    total_harga = 0
    for item_id, total_qty in aggregated_qty.items():
        menu = items_db[item_id]
        menu["stok"] -= total_qty
        subtotal = menu["harga"] * total_qty
        total_harga += subtotal
        detail_items.append({
            "item_id": menu["id"],
            "nama_barang": menu["nama_barang"],
            "harga_satuan": menu["harga"],
            "jumlah": total_qty,
            "subtotal": subtotal
        })

    order_id = max(orders_db.keys(), default=0) + 1
    new_order = {
        "id": order_id,
        "username": current_user["username"],
        "nama_pemesan": order.nama_pemesan.strip(),
        "tipe_pesanan": order.tipe_pesanan,
        "nomor_meja": order.nomor_meja.strip() if order.nomor_meja else "-",
        "catatan": order.catatan.strip() if order.catatan else "",
        "items": detail_items,
        "total_harga": total_harga,
        "status": "Menunggu",
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
    }
    orders_db[order_id] = new_order

    return {"message": "Pesanan berhasil dibuat", "order": new_order}

@app.get("/orders")
async def get_all_orders(current_user: dict = Depends(require_admin)):
    # Urutkan dari pesanan terbaru
    return sorted(orders_db.values(), key=lambda x: x["id"], reverse=True)

@app.get("/orders/me")
async def get_my_orders(current_user: dict = Depends(get_current_user)):
    my_orders = [o for o in orders_db.values() if o["username"] == current_user["username"]]
    return sorted(my_orders, key=lambda x: x["id"], reverse=True)

@app.patch("/orders/{order_id}/status")
async def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    current_user: dict = Depends(require_admin)
):
    if order_id not in orders_db:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan")

    order = orders_db[order_id]
    old_status = order["status"]

    # Kembalikan stok jika pesanan dibatalkan (dan sebelumnya belum dibatalkan)
    if payload.status == "Dibatalkan" and old_status != "Dibatalkan":
        for item in order["items"]:
            if item["item_id"] in items_db:
                items_db[item["item_id"]]["stok"] += item["jumlah"]

    order["status"] = payload.status
    return {"message": "Status pesanan diperbarui", "order": order}

# ==================== ENDPOINT STATISTIK ADMIN ====================
@app.get("/admin/stats")
async def get_admin_stats(current_user: dict = Depends(require_admin)):
    all_orders = list(orders_db.values())
    active_orders = [o for o in all_orders if o["status"] in ("Menunggu", "Diproses")]
    total_revenue = sum(o["total_harga"] for o in all_orders if o["status"] != "Dibatalkan")
    low_stock_items = [i for i in items_db.values() if i["stok"] <= 5]

    return {
        "total_menu": len(items_db),
        "total_pesanan": len(all_orders),
        "pesanan_aktif": len(active_orders),
        "total_pendapatan": total_revenue,
        "menu_stok_menipis": len(low_stock_items),
    }