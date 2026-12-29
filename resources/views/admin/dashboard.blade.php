<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Admin Dashboard - Aceh Explorer</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/cropperjs/1.6.2/cropper.min.css" />
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
    <style>
        /* Pastikan area cropper selalu full frame tanpa mengecil di tengah */
        #image-upload-box.has-cropper {
            padding: 0 !important;
            height: 280px;
            overflow: hidden;
            cursor: move;
        }
        #image-upload-box.has-cropper .cropper-container {
            width: 100% !important;
            height: 100% !important;
        }
        #dest-image-preview {
            display: block;
            max-width: 100%;
        }
        /* Saat opsi Buka 24 Jam atau Tidak Diketahui dicentang, pemilih jam redup dan tidak bisa diklik */
        .time-range-wrap.disabled {
            opacity: 0.45;
            pointer-events: none;
        }
        /* Ubah warna centang checkbox agar sesuai tema website (#112219 seperti tombol Simpan Destinasi) */
        .form-check-input.theme-checkbox {
            cursor: pointer;
            border-color: rgba(17, 34, 25, 0.35);
        }
        .form-check-input.theme-checkbox:checked {
            background-color: #112219;
            border-color: #112219;
        }
        .form-check-input.theme-checkbox:focus {
            border-color: #112219;
            box-shadow: 0 0 0 0.2rem rgba(17, 34, 25, 0.18);
        }
    </style>
</head>
<body>

    <div class="admin-layout">
        <!-- Sidebar -->
        <aside class="admin-sidebar">
            <div class="sidebar-brand">
                <span class="font-serif fw-bold fs-5 text-white">Aceh Explorer</span>
                <span class="admin-badge">Admin</span>
            </div>

            <nav class="sidebar-nav">
                <button type="button" class="nav-item-btn active" data-section="section-ringkasan">
                    <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                        <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                        <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                        <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                    </svg>
                    <span>Dashboard</span>
                </button>

                <button type="button" class="nav-item-btn" data-section="section-destinasi">
                    <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path d="M12 21s-7-5.686-7-11a7 7 0 1114 0c0 5.314-7 11-7 11z" stroke-linecap="round" stroke-linejoin="round"></path>
                        <circle cx="12" cy="10" r="2.5"></circle>
                    </svg>
                    <span>Kelola Destinasi</span>
                </button>
            </nav>

            <div class="sidebar-footer">
                <a href="{{ url('/peta') }}" class="sidebar-link">
                    <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                    Lihat Peta
                </a>
                <a href="{{ url('/login') }}" class="sidebar-link">
                    <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                    Keluar
                </a>
            </div>
        </aside>

        <!-- Konten Utama -->
        <main class="admin-main">
            <!-- Section 1: Ringkasan Dashboard -->
            <section id="section-ringkasan" class="admin-section">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                    <div>
                        <h1 class="font-serif fw-bold fs-3 mb-1 text-white">Ringkasan Dashboard</h1>
                        <p class="small mb-0 text-cream-muted">Kelola destinasi wisata Banda Aceh &amp; Aceh Besar dalam satu tempat.</p>
                    </div>
                    <button type="button" class="btn-gold" id="btn-quick-add">
                        + Tambah Destinasi
                    </button>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-12 col-sm-4">
                        <div class="stat-card">
                            <span class="stat-label">Total Destinasi</span>
                            <div class="stat-value" id="stat-total-dest">0</div>
                        </div>
                    </div>
                    <div class="col-12 col-sm-4">
                        <div class="stat-card">
                            <span class="stat-label">Total Ulasan</span>
                            <div class="stat-value" id="stat-total-reviews">0</div>
                        </div>
                    </div>
                    <div class="col-12 col-sm-4">
                        <div class="stat-card">
                            <span class="stat-label">Rata-rata Rating</span>
                            <div class="stat-value text-gold" id="stat-avg-rating">4.8 ★</div>
                        </div>
                    </div>
                </div>

                <div class="admin-card">
                    <div class="d-flex align-items-center justify-content-between mb-3 px-2">
                        <h2 class="fs-6 fw-semibold mb-0 text-white">Destinasi Terbaru</h2>
                        <button type="button" class="btn-see-all" id="btn-see-all-dest">Lihat Semua →</button>
                    </div>
                    <!-- Tampilan daftar sama seperti Kelola Destinasi (tanpa header tabel) -->
                    <div id="recent-dest-container" class="d-flex flex-column gap-2"></div>
                </div>
            </section>

            <!-- Section 2: Kelola Destinasi -->
            <section id="section-destinasi" class="admin-section d-none">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
                    <div>
                        <h1 class="font-serif fw-bold fs-3 mb-1 text-white">Kelola Destinasi</h1>
                        <p class="small mb-0 text-cream-muted">Klik salah satu destinasi untuk mengedit atau menghapus, atau klik Lihat Ulasan.</p>
                    </div>
                    <button type="button" class="btn-gold" id="btn-open-add-modal">
                        + Tambah Destinasi
                    </button>
                </div>

                <!-- Bar Filter Wilayah + Search Bar -->
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                    <div class="d-flex flex-wrap align-items-center gap-2" id="region-filter-group">
                        <button type="button" class="filter-pill active" data-region="Semua">Semua</button>
                        <button type="button" class="filter-pill" data-region="Banda Aceh">Banda Aceh</button>
                        <button type="button" class="filter-pill" data-region="Aceh Besar">Aceh Besar</button>
                    </div>

                    <div class="dest-search-wrap">
                        <svg class="dest-search-icon" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-linecap="round" stroke-linejoin="round"></path>
                        </svg>
                        <input type="text" id="dest-search-input" class="dest-search-input" placeholder="Cari destinasi...">
                    </div>
                </div>

                <!-- Daftar Destinasi (Gambar, Nama, & Tombol Lihat Ulasan) -->
                <div class="admin-card p-2">
                    <div id="dest-list-container" class="d-flex flex-column gap-2"></div>
                </div>
            </section>
        </main>
    </div>

    <!-- Modal Tambah / Edit Destinasi -->
    <div class="modal fade" id="destinationModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <form id="destination-form" class="modal-content admin-modal">
                <div class="modal-header border-subtle">
                    <h5 class="modal-title font-serif fw-bold text-white" id="modal-dest-title">Tambah Destinasi</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Tutup"></button>
                </div>

                <div class="modal-body">
                    <input type="hidden" id="dest-id">
                    <input type="hidden" id="dest-lat" value="5.5535">
                    <input type="hidden" id="dest-lng" value="95.3175">
                    <input type="hidden" id="dest-kategori" value="Pantai">
                    <input type="hidden" id="dest-wilayah" value="Banda Aceh">

                    <div class="row g-3">
                        <!-- Upload Gambar + Cropper Full Frame -->
                        <div class="col-12">
                            <label class="form-label admin-label d-flex justify-content-between align-items-center">
                                <span>Foto Destinasi</span>
                                <span class="small text-cream-muted d-none" id="crop-hint">Geser atau scroll untuk menyesuaikan posisi gambar</span>
                            </label>
                            <div class="image-upload-box" id="image-upload-box">
                                <img id="dest-image-preview" src="" alt="Preview Foto" class="d-none" crossorigin="anonymous">
                                <div id="image-upload-placeholder" class="text-center py-3">
                                    <svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" class="text-gold mb-2">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                        <polyline points="21 15 16 10 5 21"></polyline>
                                    </svg>
                                    <p class="small mb-0 text-cream-muted">Klik untuk memilih gambar destinasi (JPG/PNG)</p>
                                </div>
                                <input type="file" id="dest-image-input" accept="image/*" class="d-none">
                            </div>
                            <button type="button" class="btn btn-sm btn-outline-cream mt-2 d-none" id="btn-change-image">Ganti Foto Lain</button>
                        </div>

                        <div class="col-12 col-md-6">
                            <label class="form-label admin-label">Nama Destinasi</label>
                            <input type="text" id="dest-nama" class="form-control admin-input" placeholder="Contoh: Pantai Lampuuk" required>
                        </div>

                        <!-- Custom Select Kategori -->
                        <div class="col-6 col-md-3">
                            <label class="form-label admin-label">Kategori</label>
                            <div class="custom-select-wrap" id="select-kategori">
                                <button type="button" class="custom-select-trigger">
                                    <span class="custom-select-text">Pantai</span>
                                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"></path>
                                    </svg>
                                </button>
                                <div class="custom-select-menu">
                                    <button type="button" class="custom-select-option active" data-value="Pantai">Pantai</button>
                                    <button type="button" class="custom-select-option" data-value="Alam">Alam</button>
                                    <button type="button" class="custom-select-option" data-value="Sejarah">Sejarah</button>
                                    <button type="button" class="custom-select-option" data-value="Religi">Religi</button>
                                    <button type="button" class="custom-select-option" data-value="Rekreasi">Rekreasi</button>
                                    <button type="button" class="custom-select-option" data-value="Budaya">Budaya</button>
                                </div>
                            </div>
                        </div>

                        <!-- Custom Select Wilayah -->
                        <div class="col-6 col-md-3">
                            <label class="form-label admin-label">Wilayah</label>
                            <div class="custom-select-wrap" id="select-wilayah">
                                <button type="button" class="custom-select-trigger">
                                    <span class="custom-select-text">Banda Aceh</span>
                                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"></path>
                                    </svg>
                                </button>
                                <div class="custom-select-menu">
                                    <button type="button" class="custom-select-option active" data-value="Banda Aceh">Banda Aceh</button>
                                    <button type="button" class="custom-select-option" data-value="Aceh Besar">Aceh Besar</button>
                                </div>
                            </div>
                        </div>

                        <!-- Alamat (Otomatis terisi saat klik peta) -->
                        <div class="col-12 col-md-6">
                            <label class="form-label admin-label">Alamat</label>
                            <input type="text" id="dest-alamat" class="form-control admin-input" placeholder="Klik lokasi di peta untuk mengisi alamat otomatis..." required>
                        </div>

                        <!-- Pemilih Jam Operasional Custom + Opsi Buka 24 Jam & Tidak Diketahui -->
                        <div class="col-12 col-md-6">
                            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                                <label class="form-label admin-label mb-0">Jam Operasional</label>
                                <div class="d-flex align-items-center gap-3">
                                    <div class="form-check m-0">
                                        <input class="form-check-input theme-checkbox" type="checkbox" id="dest-buka-24jam">
                                        <label class="form-check-label small text-cream-muted" for="dest-buka-24jam" style="cursor: pointer;">Buka 24 Jam</label>
                                    </div>
                                    <div class="form-check m-0">
                                        <input class="form-check-input theme-checkbox" type="checkbox" id="dest-jam-unknown">
                                        <label class="form-check-label small text-cream-muted" for="dest-jam-unknown" style="cursor: pointer;">Tidak Diketahui</label>
                                    </div>
                                </div>
                            </div>
                            <div class="time-range-wrap" id="time-range-wrap">
                                <input type="hidden" id="dest-jam-buka" value="08:00">
                                <input type="hidden" id="dest-jam-tutup" value="17:00">

                                <!-- Jam Buka -->
                                <div class="custom-time-wrap" id="time-picker-buka">
                                    <button type="button" class="custom-time-trigger">
                                        <span class="custom-time-text">08:00</span>
                                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                            <circle cx="12" cy="12" r="9"></circle>
                                            <path d="M12 7v5l3 2" stroke-linecap="round" stroke-linejoin="round"></path>
                                        </svg>
                                    </button>
                                    <div class="custom-time-menu">
                                        <div class="time-col time-col-hour"></div>
                                        <div class="time-col time-col-min"></div>
                                    </div>
                                </div>

                                <span class="time-range-sep">–</span>

                                <!-- Jam Tutup -->
                                <div class="custom-time-wrap" id="time-picker-tutup">
                                    <button type="button" class="custom-time-trigger">
                                        <span class="custom-time-text">17:00</span>
                                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                            <circle cx="12" cy="12" r="9"></circle>
                                            <path d="M12 7v5l3 2" stroke-linecap="round" stroke-linejoin="round"></path>
                                        </svg>
                                    </button>
                                    <div class="custom-time-menu">
                                        <div class="time-col time-col-hour"></div>
                                        <div class="time-col time-col-min"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-12">
                            <label class="form-label admin-label">Deskripsi</label>
                            <textarea id="dest-deskripsi" rows="3" class="form-control admin-input" placeholder="Jelaskan daya tarik destinasi ini..." required></textarea>
                        </div>

                        <!-- Mini-Map Interaktif untuk Pin Lokasi Langsung -->
                        <div class="col-12">
                            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                                <label class="form-label admin-label mb-0">Pin Lokasi di Peta</label>
                                <span class="small text-cream-muted" id="pin-status-text">Klik peta atau geser pin merah untuk mengisi alamat otomatis</span>
                            </div>
                            <div id="admin-picker-map"></div>
                        </div>
                    </div>
                </div>

                <div class="modal-footer border-subtle d-flex justify-content-between align-items-center">
                    <div>
                        <button type="button" class="btn-action-delete d-none" id="btn-delete-in-modal">Hapus Destinasi</button>
                    </div>
                    <div class="d-flex gap-2">
                        <button type="button" class="btn-outline-cream" data-bs-dismiss="modal">Batal</button>
                        <button type="submit" class="btn-gold">Simpan Destinasi</button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Lihat Ulasan (Tanpa Header Judul, Tombol Close di Baris Sendiri) -->
    <div class="modal fade" id="reviewsModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-md modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content admin-modal">
                <div class="modal-body pt-3 pb-4 px-4">
                    <div class="reviews-modal-topbar">
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
                    </div>
                    <div id="reviews-modal-list" class="d-flex flex-column gap-3"></div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/cropperjs/1.6.2/cropper.min.js"></script>
    <script>
        window.initialDestinations = @json($destinations);
    </script>
    <script src="{{ asset('js/admin.js') }}"></script>
</body>
</html>
