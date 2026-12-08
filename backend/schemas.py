from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Literal

class ItemSchema(BaseModel):
    id: Optional[int] = None
    nama_barang: str = Field(min_length=1)
    kategori: str
    stok: int = Field(ge=0)
    harga: float = Field(ge=0)
    deskripsi: Optional[str] = None
    gambar_url: Optional[str] = None
    is_signature: bool = False

    model_config = ConfigDict(from_attributes=True)

class LoginRequest(BaseModel):
    username: str
    password: str

class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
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