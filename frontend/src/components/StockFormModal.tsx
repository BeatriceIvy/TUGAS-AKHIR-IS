"use client";

/**
 * StockFormModal — Anggota 4 (feat/create-update)
 *
 * Satu modal untuk dua mode:
 *  - Tambah Barang Baru  (POST /items/{id})    -> saat prop `barang` kosong
 *  - Edit Data Barang    (PUT  /items/{id})    -> saat prop `barang` diisi,
 *                                                 form otomatis terisi data lama
 *
 * Catatan: di main.py, id barang dikirim lewat URL (bukan body), jadi pada mode
 * Tambah form meminta "ID Barang".
 *
 * Cara pakai di StockTable.tsx / page.tsx (punya Anggota 3):
 *
 *   const [modalOpen, setModalOpen] = useState(false);
 *   const [selected, setSelected] = useState<Barang | null>(null);
 *
 *   // tombol "Tambah Barang"
 *   onClick={() => { setSelected(null); setModalOpen(true); }}
 *   // tombol "Edit" di baris tabel
 *   onClick={() => { setSelected(row); setModalOpen(true); }}
 *
 *   <StockFormModal
 *     isOpen={modalOpen}
 *     barang={selected}
 *     onClose={() => setModalOpen(false)}
 *     onSaved={(barang, mode) => { refetchTabel(); }}   // Toast: milik Anggota 5
 *   />
 */

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

/* ------------------------------------------------------------------ */
/* Konfigurasi — sesuaikan dengan Back-End di branch main              */
/* ------------------------------------------------------------------ */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
// Sesuai main.py: POST /items/{item_id} dan PUT /items/{item_id}.
const ENDPOINT = "/items";
// POST /login mengembalikan `access_token`. Nama key localStorage-nya ditentukan
// halaman Login; dua nama yang umum dicoba berurutan. Sesuaikan jika berbeda.
const TOKEN_KEYS = ["access_token", "token"];

function getToken(): string | null {
  for (const key of TOKEN_KEYS) {
    const value = localStorage.getItem(key);
    if (value) return value;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Tipe data — nama field mengikuti kontrak API Back-End               */
/* ------------------------------------------------------------------ */
export interface Barang {
  id?: number;
  nama_barang: string;
  kategori: string;
  stok: number;
  harga: number;
  deskripsi?: string | null;
}

export type FormMode = "create" | "edit";

interface StockFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Dipanggil setelah POST/PUT sukses. Pakai untuk refresh tabel & tampilkan toast. */
  onSaved?: (barang: Barang, mode: FormMode) => void;
  /** Kosong/null = mode Tambah. Terisi = mode Edit (form diisi data lama). */
  barang?: Barang | null;
}

type FieldKey = "id" | "nama_barang" | "kategori" | "stok" | "harga";
type FormErrors = Partial<Record<FieldKey, string>>;

interface FormValues {
  id: string;
  nama_barang: string;
  kategori: string;
  stok: string; // string dulu supaya input bisa kosong; diubah ke number saat kirim
  harga: string;
  deskripsi: string;
}

const EMPTY_FORM: FormValues = {
  id: "",
  nama_barang: "",
  kategori: "",
  stok: "",
  harga: "",
  deskripsi: "",
};

/* ------------------------------------------------------------------ */
/* Helper                                                              */
/* ------------------------------------------------------------------ */
function toFormValues(barang?: Barang | null): FormValues {
  if (!barang) return EMPTY_FORM;
  return {
    id: barang.id != null ? String(barang.id) : "",
    nama_barang: barang.nama_barang ?? "",
    kategori: barang.kategori ?? "",
    stok: String(barang.stok ?? ""),
    harga: String(barang.harga ?? ""),
    deskripsi: barang.deskripsi ?? "",
  };
}

function validate(values: FormValues, mode: FormMode): FormErrors {
  const errors: FormErrors = {};

  if (mode === "create") {
    const id = Number(values.id);
    if (values.id.trim() === "") errors.id = "ID barang wajib diisi.";
    else if (!Number.isInteger(id) || id < 1)
      errors.id = "ID harus bilangan bulat positif.";
  }

  if (!values.nama_barang.trim()) errors.nama_barang = "Nama barang wajib diisi.";
  if (!values.kategori.trim()) errors.kategori = "Kategori wajib diisi.";

  if (values.stok.trim() === "") {
    errors.stok = "Stok wajib diisi.";
  } else {
    const stok = Number(values.stok);
    if (!Number.isFinite(stok)) errors.stok = "Stok harus berupa angka.";
    else if (!Number.isInteger(stok)) errors.stok = "Stok harus bilangan bulat.";
    else if (stok < 0) errors.stok = "Stok tidak boleh negatif.";
  }

  if (values.harga.trim() === "") {
    errors.harga = "Harga wajib diisi.";
  } else {
    const harga = Number(values.harga);
    if (!Number.isFinite(harga)) errors.harga = "Harga harus berupa angka.";
    else if (harga < 0) errors.harga = "Harga tidak boleh negatif.";
  }

  return errors;
}

/** Ambil pesan error dari respons FastAPI ({ detail: string | [{ msg }] }). */
function extractErrorMessage(body: unknown, status: number): string {
  if (status === 401 || status === 403)
    return "Anda belum login atau sesi sudah berakhir. Silakan login ulang.";
  if (status === 404) return "Barang dengan ID tersebut tidak ditemukan di server.";
  if (status === 409) return "ID barang sudah dipakai. Gunakan ID lain.";
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const msg = detail
        .map((d) =>
          d && typeof d === "object" && "msg" in d
            ? String((d as { msg: unknown }).msg)
            : "",
        )
        .filter(Boolean)
        .join("; ");
      if (msg) return msg;
    }
  }
  return `Gagal menyimpan data (kode ${status}).`;
}

/* ------------------------------------------------------------------ */
/* Komponen                                                            */
/* ------------------------------------------------------------------ */
/**
 * Pembungkus: saat ditutup tidak merender apa-apa. Saat dibuka, isi form
 * dibuat baru dari prop `barang` (kosong = Tambah, terisi = Edit). `key`
 * memastikan form di-reset kalau baris yang di-edit berganti.
 */
export default function StockFormModal(props: StockFormModalProps) {
  if (!props.isOpen) return null;
  return <StockFormModalBody key={props.barang?.id ?? "baru"} {...props} />;
}

function StockFormModalBody({ onClose, onSaved, barang }: StockFormModalProps) {
  const mode: FormMode = barang ? "edit" : "create";

  const [values, setValues] = useState<FormValues>(() => toFormValues(barang));
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Tutup dengan tombol Esc.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitting, onClose]);

  const handleChange =
    (field: keyof FormValues) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
      if (field in errors) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const found = validate(values, mode);
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length > 0) return;

    if (mode === "edit" && barang?.id == null) {
      setServerError("Data yang diedit tidak punya id.");
      return;
    }

    const payload = {
      nama_barang: values.nama_barang.trim(),
      kategori: values.kategori.trim(),
      stok: Number(values.stok),
      harga: Number(values.harga),
      deskripsi: values.deskripsi.trim(),
    };

    const itemId = mode === "edit" ? barang!.id! : Number(values.id);
    const url = `${API_URL}${ENDPOINT}/${itemId}`;

    setSubmitting(true);
    try {
      const token = getToken();
      const res = await fetch(url, {
        method: mode === "edit" ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const body: unknown = await res.json().catch(() => null);

      if (!res.ok) {
        setServerError(extractErrorMessage(body, res.status));
        return;
      }

      // main.py membalas { message, item }. Pastikan server benar-benar menyimpan
      // field kita: kalau model Item di Back-End belum disamakan dengan kontrak,
      // FastAPI diam-diam membuang field asing dan menyimpan data kosong.
      const stored =
        body && typeof body === "object" && "item" in body
          ? ((body as { item: Record<string, unknown> | null }).item ?? null)
          : null;
      if (stored && stored.nama_barang == null) {
        setServerError(
          "Back-End belum menyimpan data ini: field nama_barang tidak dikenali. Minta ketua tim menyamakan model Item di main.py dengan kontrak API.",
        );
        return;
      }

      onSaved?.({ ...payload, id: itemId }, mode);
      onClose();
    } catch {
      setServerError(
        "Tidak dapat terhubung ke server. Pastikan Back-End FastAPI sedang berjalan.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: FieldKey) =>
    errors[field]
      ? "w-full rounded-lg border border-rose-600 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-600/20"
      : "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20";

  const submitClass =
    mode === "edit"
      ? "inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
      : "inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60";

  const title = mode === "edit" ? "Edit Data Barang" : "Tambah Barang Baru";
  const subtitle =
    mode === "edit"
      ? "Ubah data barang lalu simpan perubahan."
      : "Isi data barang yang akan ditambahkan ke stok.";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-form-title"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="stock-form-title"
              className="text-lg font-semibold text-slate-800"
            >
              {title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-60"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4 px-6 py-5">
            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-100 px-3 py-2 text-sm text-rose-700"
              >
                {serverError}
              </div>
            )}

            <div>
              <label
                htmlFor="id"
                className="mb-1 block text-sm font-medium text-slate-500"
              >
                ID Barang
              </label>
              <input
                id="id"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                autoFocus={mode === "create"}
                readOnly={mode === "edit"}
                value={values.id}
                onChange={handleChange("id")}
                placeholder="Contoh: 1"
                aria-invalid={!!errors.id}
                aria-describedby={errors.id ? "err-id" : undefined}
                className={
                  mode === "edit"
                    ? "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                    : inputClass("id")
                }
              />
              {errors.id && (
                <p id="err-id" className="mt-1 text-xs text-rose-600">
                  {errors.id}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="nama_barang"
                className="mb-1 block text-sm font-medium text-slate-500"
              >
                Nama Barang
              </label>
              <input
                id="nama_barang"
                type="text"
                autoFocus={mode === "edit"}
                value={values.nama_barang}
                onChange={handleChange("nama_barang")}
                placeholder="Contoh: Beras Premium 5 kg"
                aria-invalid={!!errors.nama_barang}
                aria-describedby={errors.nama_barang ? "err-nama_barang" : undefined}
                className={inputClass("nama_barang")}
              />
              {errors.nama_barang && (
                <p id="err-nama_barang" className="mt-1 text-xs text-rose-600">
                  {errors.nama_barang}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="kategori"
                className="mb-1 block text-sm font-medium text-slate-500"
              >
                Kategori
              </label>
              <input
                id="kategori"
                type="text"
                value={values.kategori}
                onChange={handleChange("kategori")}
                placeholder="Contoh: Sembako"
                aria-invalid={!!errors.kategori}
                aria-describedby={errors.kategori ? "err-kategori" : undefined}
                className={inputClass("kategori")}
              />
              {errors.kategori && (
                <p id="err-kategori" className="mt-1 text-xs text-rose-600">
                  {errors.kategori}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="stok"
                  className="mb-1 block text-sm font-medium text-slate-500"
                >
                  Stok
                </label>
                <input
                  id="stok"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={values.stok}
                  onChange={handleChange("stok")}
                  placeholder="0"
                  aria-invalid={!!errors.stok}
                  aria-describedby={errors.stok ? "err-stok" : undefined}
                  className={inputClass("stok")}
                />
                {errors.stok && (
                  <p id="err-stok" className="mt-1 text-xs text-rose-600">
                    {errors.stok}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="harga"
                  className="mb-1 block text-sm font-medium text-slate-500"
                >
                  Harga (Rp)
                </label>
                <input
                  id="harga"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={values.harga}
                  onChange={handleChange("harga")}
                  placeholder="0"
                  aria-invalid={!!errors.harga}
                  aria-describedby={errors.harga ? "err-harga" : undefined}
                  className={inputClass("harga")}
                />
                {errors.harga && (
                  <p id="err-harga" className="mt-1 text-xs text-rose-600">
                    {errors.harga}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="deskripsi"
                className="mb-1 block text-sm font-medium text-slate-500"
              >
                Deskripsi <span className="font-normal">(opsional)</span>
              </label>
              <textarea
                id="deskripsi"
                rows={3}
                value={values.deskripsi}
                onChange={handleChange("deskripsi")}
                placeholder="Keterangan tambahan tentang barang"
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-60"
            >
              Batal
            </button>
            <button type="submit" disabled={submitting} className={submitClass}>
              {submitting && (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 1 1-6.2-8.55" />
                </svg>
              )}
              {submitting
                ? "Menyimpan..."
                : mode === "edit"
                  ? "Simpan Perubahan"
                  : "Simpan Data Baru"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
