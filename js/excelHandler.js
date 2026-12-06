export function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    if (!window.XLSX) {
      reject(new Error("Library SheetJS (xlsx) belum dimuat."));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, {
          type: "array",
        });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        // Baca sebagai array of objects menggunakan baris pertama sebagai header
        const jsonRows = XLSX.utils.sheet_to_json(firstSheet, {
          defval: "",
        });

        if (!jsonRows || jsonRows.length === 0) {
          reject(
            new Error("File Excel kosong atau tidak memiliki baris data.")
          );
          return;
        }

        const assets = mapStructuredRowsToAssets(jsonRows);
        if (assets.length === 0) {
          reject(
            new Error(
              'Tidak ada baris data aset yang valid. Pastikan kolom "Kode Aset" dan "Nama Aset" terisi.'
            )
          );
          return;
        }

        resolve(assets);
      } catch (err) {
        reject(new Error("Gagal membaca file Excel: " + err.message));
      }
    };
    reader.onerror = () =>
      reject(new Error("Terjadi kesalahan saat membaca file."));
    reader.readAsArrayBuffer(file);
  });
}

function mapStructuredRowsToAssets(rows) {
  const assets = [];

  rows.forEach((row, idx) => {
    // Normalisasi key header menjadi huruf kecil tanpa spasi berlebih
    const norm = {};
    Object.keys(row).forEach((k) => {
      norm[k.trim().toLowerCase()] = String(row[k] ?? "").trim();
    });

    const code =
      norm["kode aset"] ||
      norm["kode"] ||
      norm["code"] ||
      norm["barcode"] ||
      "";
    const name =
      norm["nama aset"] ||
      norm["nama"] ||
      norm["name"] ||
      norm["nama barang"] ||
      "";

    // Lewati jika baris kosong atau merupakan baris header duplikat
    if (!code || !name || code.toLowerCase() === "kode aset") return;

    const category = norm["kategori"] || norm["category"] || "Lainnya";
    const initialLocation =
      norm["lokasi terdaftar"] ||
      norm["lokasi awal"] ||
      norm["lokasi"] ||
      norm["location"] ||
      "Gudang Utama";
    const actualLocation = norm["lokasi aktual"] || initialLocation;
    const pic = norm["pic / pengguna"] || norm["pic"] || "-";

    const rawStatus = (
      norm["status opname"] ||
      norm["status"] ||
      ""
    ).toLowerCase();
    const isVerified =
      rawStatus === "verified" ||
      rawStatus === "sudah di-opname" ||
      rawStatus === "terverifikasi";

    const condition =
      norm["kondisi fisik"] || norm["kondisi"] || norm["condition"] || "-";
    const noteStatus =
      norm["catatan"] ||
      norm["status operasional"] ||
      norm["notestatus"] ||
      "-";
    const scannedAt = norm["waktu verifikasi"] || norm["scannedat"] || "";
    const notes =
      norm["keterangan tambahan"] || norm["keterangan"] || norm["notes"] || "";
    const asal = (norm["keterangan asal"] || "").toLowerCase();

    assets.push({
      id: `ast-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      code,
      name,
      category,
      initialLocation,
      actualLocation,
      pic,
      status: isVerified ? "VERIFIED" : "PENDING",
      condition: condition || "-",
      noteStatus: noteStatus || "-",
      notes,
      scannedAt: scannedAt && scannedAt !== "-" ? scannedAt : null,
      isUnregistered:
        asal.includes("temuan baru") || asal.includes("tak terdaftar"),
    });
  });

  return assets;
}

export function parseRawTextToAssets(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const assets = [];

  lines.forEach((line, idx) => {
    const cols = line.includes("\t") ? line.split("\t") : line.split(",");
    const clean = cols.map((c) => c.trim().replace(/^"|"$/g, ""));

    // Jika kolom pertama berupa angka urut (No) dan kolom kedua adalah kode aset, geser otomatis
    const hasNoCol =
      /^\d+$/.test(clean[0]) && clean.length >= 3 && clean[1].includes(".");
    const offset = hasNoCol ? 1 : 0;

    const code = clean[offset] || "";
    const name = clean[offset + 1] || "";
    if (
      !code ||
      !name ||
      code.toLowerCase() === "kode aset" ||
      code.toLowerCase() === "no"
    )
      return;

    const category = clean[offset + 2] || "Lainnya";
    const initialLocation = clean[offset + 3] || "Gudang Utama";
    const pic = clean[offset + 4] || "-";

    assets.push({
      id: `ast-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      code,
      name,
      category,
      initialLocation,
      actualLocation: initialLocation,
      pic,
      status: "PENDING",
      condition: "-",
      noteStatus: "-",
      notes: "",
      scannedAt: null,
      isUnregistered: false,
    });
  });

  return assets;
}

export function exportAssetsToExcel(assets) {
  if (!window.XLSX) throw new Error("Library SheetJS (xlsx) belum dimuat.");

  const reportRows = assets.map((a, index) => ({
    No: index + 1,
    "Kode Aset": a.code,
    "Nama Aset": a.name,
    Kategori: a.category,
    "Status Opname":
      a.status === "VERIFIED" ? "Sudah Di-opname" : "Belum Di-opname",
    "Kondisi Fisik": a.condition || "-",
    Catatan: a.noteStatus || "-",
    "Lokasi Terdaftar": a.initialLocation,
    "Lokasi Aktual": a.actualLocation,
    "PIC / Pengguna": a.pic || "-",
    "Waktu Verifikasi": a.scannedAt || "-",
    "Keterangan Asal": a.isUnregistered
      ? "Temuan Baru (Tak Terdaftar)"
      : "Master Data",
    "Keterangan Tambahan": a.notes || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(reportRows);
  worksheet["!cols"] = [
    {
      wch: 5,
    },
    {
      wch: 18,
    },
    {
      wch: 30,
    },
    {
      wch: 16,
    },
    {
      wch: 18,
    },
    {
      wch: 15,
    },
    {
      wch: 16,
    },
    {
      wch: 24,
    },
    {
      wch: 24,
    },
    {
      wch: 20,
    },
    {
      wch: 18,
    },
    {
      wch: 26,
    },
    {
      wch: 28,
    },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Hasil Stock Opname");

  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Laporan_Stock_Opname_${dateStr}.xlsx`);
}

export function downloadTemplateExcel() {
  if (!window.XLSX) throw new Error("Library SheetJS (xlsx) belum dimuat.");

  const sampleRows = [
    {
      No: 1,
      "Kode Aset": "320.22.11.0121",
      "Nama Aset": "Laptop Lenovo ThinkPad T14",
      Kategori: "Perangkat IT",
      "Status Opname": "Belum Di-opname",
      "Kondisi Fisik": "-",
      Catatan: "-",
      "Lokasi Terdaftar": "Ruang IT & Pengembangan",
      "Lokasi Aktual": "Ruang IT & Pengembangan",
      "PIC / Pengguna": "Budi Santoso",
      "Waktu Verifikasi": "-",
      "Keterangan Asal": "Master Data",
      "Keterangan Tambahan": "",
    },
    {
      No: 2,
      "Kode Aset": "320.22.11.0122",
      "Nama Aset": 'Monitor Dell UltraSharp 24"',
      Kategori: "Perangkat IT",
      "Status Opname": "Belum Di-opname",
      "Kondisi Fisik": "-",
      Catatan: "-",
      "Lokasi Terdaftar": "Ruang Keuangan",
      "Lokasi Aktual": "Ruang Keuangan",
      "PIC / Pengguna": "Siti Aminah",
      "Waktu Verifikasi": "-",
      "Keterangan Asal": "Master Data",
      "Keterangan Tambahan": "",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  worksheet["!cols"] = [
    {
      wch: 5,
    },
    {
      wch: 18,
    },
    {
      wch: 30,
    },
    {
      wch: 16,
    },
    {
      wch: 18,
    },
    {
      wch: 15,
    },
    {
      wch: 16,
    },
    {
      wch: 24,
    },
    {
      wch: 24,
    },
    {
      wch: 20,
    },
    {
      wch: 18,
    },
    {
      wch: 26,
    },
    {
      wch: 28,
    },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template Master Aset");
  XLSX.writeFile(workbook, "Template_Master_Aset.xlsx");
}
