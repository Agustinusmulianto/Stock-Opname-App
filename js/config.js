export const APP_INFO = {
    NAME: 'InventarisKu',
    SUFFIX: 'Pro',
    SUBTITLE: 'Sistem Inventarisasi & Audit Aset Berbasis QR'
};

export const DB_CONFIG = {
    NAME: 'AsetOpnameProDB',
    VERSION: 1,
    STORES: {
        ASSETS: 'assets',
        LOGS: 'scan_logs'
    }
};

export const DEFAULT_ASSETS = [
    {
        id: 'ast-1',
        code: '320.22.11.0121',
        name: 'Laptop Lenovo ThinkPad T14',
        category: 'Perangkat IT',
        initialLocation: 'Ruang IT & Pengembangan',
        actualLocation: 'Ruang IT & Pengembangan',
        pic: 'Budi Santoso',
        status: 'PENDING',
        condition: '-',
        notes: '',
        scannedAt: null,
        isUnregistered: false
    },
    {
        id: 'ast-2',
        code: '320.22.11.0122',
        name: 'Monitor Dell UltraSharp 24"',
        category: 'Perangkat IT',
        initialLocation: 'Ruang IT & Pengembangan',
        actualLocation: 'Ruang IT & Pengembangan',
        pic: 'Budi Santoso',
        status: 'PENDING',
        condition: '-',
        notes: '',
        scannedAt: null,
        isUnregistered: false
    },
    {
        id: 'ast-3',
        code: '320.22.11.0123',
        name: 'Printer Epson EcoTank L3210',
        category: 'Elektronik',
        initialLocation: 'Ruang Administrasi & Keuangan',
        actualLocation: 'Ruang Administrasi & Keuangan',
        pic: 'Rina Marlina',
        status: 'PENDING',
        condition: '-',
        notes: '',
        scannedAt: null,
        isUnregistered: false
    },
    {
        id: 'ast-4',
        code: '320.22.11.0124',
        name: 'Kursi Kerja Ergonomis Ergotec',
        category: 'Furnitur Kantor',
        initialLocation: 'Ruang Rapat Utama',
        actualLocation: 'Ruang Rapat Utama',
        pic: 'Umum / GA',
        status: 'PENDING',
        condition: '-',
        notes: '',
        scannedAt: null,
        isUnregistered: false
    },
    {
        id: 'ast-5',
        code: '320.22.11.0125',
        name: 'Proyektor Epson EB-X500',
        category: 'Elektronik',
        initialLocation: 'Ruang Rapat Utama',
        actualLocation: 'Ruang Rapat Utama',
        pic: 'Umum / GA',
        status: 'PENDING',
        condition: '-',
        notes: '',
        scannedAt: null,
        isUnregistered: false
    }
];