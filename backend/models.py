from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="user", nullable=False)
    created_at = Column(DateTime, default=datetime.now)

    orders = relationship("Order", back_populates="user")


class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    nama_barang = Column(String(120), nullable=False)
    kategori = Column(String(50), index=True, nullable=False)
    stok = Column(Integer, default=0, nullable=False)
    harga = Column(Float, nullable=False)
    deskripsi = Column(String(500), nullable=True)
    gambar_url = Column(String(500), nullable=True)
    is_signature = Column(Boolean, default=False, nullable=False)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    nama_pemesan = Column(String(100), nullable=False)
    tipe_pesanan = Column(String(20), default="Dine-in", nullable=False)
    nomor_meja = Column(String(20), default="-", nullable=True)
    catatan = Column(String(300), default="", nullable=True)
    total_harga = Column(Float, nullable=False)
    status = Column(String(20), default="Menunggu", nullable=False)
    created_at = Column(DateTime, default=datetime.now)

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    item_id = Column(Integer, ForeignKey("items.id", ondelete="SET NULL"), nullable=True)
    nama_barang = Column(String(120), nullable=False)
    harga_satuan = Column(Float, nullable=False)
    jumlah = Column(Integer, nullable=False)
    subtotal = Column(Float, nullable=False)

    order = relationship("Order", back_populates="items")