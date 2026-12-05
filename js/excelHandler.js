export function parseExcelFile(file) {
    return new Promise((resolve, reject) => {
        if (typeof XLSX === "undefined") {
            reject(
                new Error("Library xlsx.full.min.js belum dimuat di folder libs/."),
            );
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, {
                    type: "array",
                });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                const rows = XLSX.utils.sheet_to_json(worksheet, {
                    header: 1,
                    defval: "",
                });
                resolve(mapRawRowsToAssets(rows));
            } catch (err) {
                reject(new Error("Format file Excel/CSV tidak valid."));
            }
        };
        reader.onerror = () =>
            reject(new Error("Gagal membaca file dari perangkat."));
        reader.readAsArrayBuffer(file);
    });
}

export function parseRawTextToAssets(rawText) {
    const lines = rawText.split(/\r?\n/).filter((line) => line.trim() !== "");
    const rows = lines.map((line) => {
        const delimiter = line.includes("\t") ?
            "\t" :
            line.includes(";") ?
            ";" :
            ",";
        return line
            .split(delimiter)
            .map((cell) => cell.trim().replace(/^"|"$/g, ""));
    });
    return mapRawRowsToAssets(rows);
}

function mapRawRowsToAssets(rows) {
    const parsedAssets = [];

    rows.forEach((cols, idx) => {
        if (!cols || cols.length === 0) return;
        const firstCol = String(cols[0] || "").trim();
        if (!firstCol) return;

        // Lewati baris header
        if (idx === 0 && /kode|code|aset|asset/i.test(firstCol)) return;

        const name = String(cols[1] || "Aset Tanpa Nama").trim();
        const category = String(cols[2] || "Umum").trim();
        const location = String(cols[3] || "Gudang / Kantor").trim();
        const pic = String(cols[4] || "-").trim();

        parsedAssets.push({
            id: `ast-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            code: firstCol,
            name,
            category,
            initialLocation: location,
            actualLocation: location,
            pic,
            status: "PENDING",
            condition: "-",
            notes: "",
            scannedAt: null,
            isUnregistered: false,
        });
    });

    return parsedAssets;
}

export function exportAssetsToExcel(assets) {
    if (typeof XLSX === "undefined") {
        throw new Error("Library SheetJS (xlsx.full.min.js) tidak ditemukan.");
    }

    const reportRows = assets.map((a, index) => ({
        No: index + 1,
        "Kode Aset": a.code,
        "Nama Aset": a.name,
        Kategori: a.category,
        "Status Opname": a.status === "VERIFIED" ? "Sudah Di-opname" : "Belum Di-opname",
        "Kondisi Fisik": a.condition,
        Catatan: a.noteStatus || "-",
        "Lokasi Terdaftar": a.initialLocation,
        "Lokasi Aktual": a.actualLocation,
        "PIC / Pengguna": a.pic || "-",
        "Waktu Verifikasi": a.scannedAt || "-",
        "Keterangan Asal": a.isUnregistered ?
            "Temuan Baru (Tak Terdaftar)" :
            "Master Data",
        "Keterangan Tambahan": a.notes || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(reportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Hasil Stock Opname");

    const dateStamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `Hasil_Stock_Opname_${dateStamp}.xlsx`);
}

export function downloadTemplateExcel() {
    if (typeof XLSX === "undefined") {
        throw new Error("Library SheetJS (xlsx.full.min.js) tidak ditemukan.");
    }

    const sampleData = [{
            "Kode Aset": "320.22.11.0121",
            "Nama Aset": "Laptop Lenovo ThinkPad T14",
            Kategori: "Perangkat IT",
            "Lokasi Awal": "Ruang IT & Pengembangan",
            PIC: "Budi Santoso",
        },
        {
            "Kode Aset": "320.22.11.0126",
            "Nama Aset": "MacBook Pro 14 M3",
            Kategori: "Perangkat IT",
            "Lokasi Awal": "Ruang Desain",
            PIC: "Andi Wijaya",
        },
        {
            "Kode Aset": "320.22.11.0127",
            "Nama Aset": "Meja Rapat Kayu Jati",
            Kategori: "Furnitur Kantor",
            "Lokasi Awal": "Ruang Meeting Lt. 1",
            PIC: "Umum / GA",
        },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Master Aset");
    XLSX.writeFile(workbook, "Template_Master_Aset.xlsx");
}