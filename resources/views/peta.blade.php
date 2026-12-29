<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Aceh - Explorer</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <link rel="stylesheet" href="{{ asset('css/peta.css') }}">
</head>
<body>

    <div class="map-fullscreen">

        <!-- Search Bar (Berdiri Sendiri di Kiri Atas) -->
        <div class="search-bar-panel" id="search-bar-panel">
            <div class="search-input-wrap">
                <svg class="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
                </svg>
                <input type="text" id="map-search-input" placeholder="Cari lokasi di peta..." autocomplete="off">
                <button type="button" class="btn-clear-search panel-hidden" id="clear-search-btn" aria-label="Batal mencari">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                        <path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                </button>
            </div>
        </div>

        <!-- Dropdown Riwayat & Saran Pencarian -->
        <div class="search-history-dropdown panel-hidden" id="search-history-dropdown"></div>

        <!-- Wrapper Pop-up Detail Destinasi + Tombol Close di Samping -->
        <div class="detail-popup-wrapper panel-hidden" id="destination-detail-panel">
            <button type="button" class="btn-close-popup-side" id="close-detail-btn" aria-label="Tutup detail destinasi">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                    <path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path>
                </svg>
            </button>

            <div class="detail-popup-panel">
                <div class="detail-body" id="destination-detail-body">
                    <img id="detail-image" class="detail-cover" src="" alt="Foto Destinasi">

                    <div class="destination-header-info">
                        <h4 class="fw-bold fs-5 text-white mb-0" id="detail-title">Nama Destinasi</h4>

                        <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
                            <span class="category-badge" id="detail-category">Kategori</span>
                            <span class="region-badge" id="detail-region">Wilayah</span>
                        </div>

                        <div class="d-flex align-items-center gap-1 mt-2" style="font-size: 0.75rem;">
                            <span style="color: var(--gold);" id="detail-header-stars">★★★★★</span>
                            <span class="fw-semibold" style="color: var(--gold);" id="detail-header-rating">0.0</span>
                            <span style="color: rgba(245,242,235,0.6); font-size: 0.7rem;" id="detail-header-count">(0 ulasan)</span>
                        </div>

                        <button type="button" class="btn-gold-full d-flex align-items-center justify-content-center gap-2 mt-3" id="btn-lihat-rute">
                            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" stroke-linecap="round" stroke-linejoin="round"></path>
                            </svg>
                            Lihat Rute
                        </button>
                    </div>

                    <!-- Tab Menu: Detail | Rating & Ulasan -->
                    <div class="detail-tabs" role="tablist">
                        <button type="button" class="detail-tab-btn active" id="tab-btn-detail" role="tab" aria-selected="true">Detail</button>
                        <button type="button" class="detail-tab-btn" id="tab-btn-reviews" role="tab" aria-selected="false">Rating &amp; Ulasan</button>
                    </div>

                    <div class="detail-content">
                        <!-- Tab 1: Detail -->
                        <div id="tab-panel-detail" role="tabpanel">
                            <p class="mb-3" id="detail-desc"></p>

                            <div class="detail-info-list">
                                <div class="detail-info-item">
                                    <span class="detail-info-icon" aria-hidden="true">
                                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                            <path d="M12 21s-7-5.686-7-11a7 7 0 1114 0c0 5.314-7 11-7 11z" stroke-linecap="round" stroke-linejoin="round"></path>
                                            <circle cx="12" cy="10" r="2.5"></circle>
                                        </svg>
                                    </span>
                                    <p class="mb-0" id="detail-address"></p>
                                </div>

                                <div class="detail-info-item">
                                    <span class="detail-info-icon" aria-hidden="true">
                                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                            <circle cx="12" cy="12" r="9"></circle>
                                            <path d="M12 7v5l3 2" stroke-linecap="round" stroke-linejoin="round"></path>
                                        </svg>
                                    </span>
                                    <p class="mb-0" id="detail-hours"></p>
                                </div>
                            </div>
                        </div>

                        <!-- Tab 2: Rating & Ulasan -->
                        <div id="tab-panel-reviews" class="panel-hidden" role="tabpanel">
                            <div class="d-flex align-items-center justify-content-between mb-2">
                                <span class="meta-label">Rating &amp; Ulasan</span>
                                <div style="font-size: 0.75rem;">
                                    <span class="fw-semibold" style="color: var(--gold);" id="review-avg">0.0 ★</span>
                                    <span style="color: rgba(245,242,235,0.6); font-size: 0.7rem;" id="review-count">(0 ulasan)</span>
                                </div>
                            </div>

                            <div class="d-flex flex-column gap-2 mb-3" id="reviews-list"></div>

                            @auth
                                <form id="review-form" class="pt-2 d-flex flex-column gap-2" style="border-top: 1px solid rgba(19, 34, 25, 0.1);">
                                    <div class="d-flex align-items-center justify-content-between">
                                        <span style="font-size: 0.7rem; font-weight: 500;">Tulis Ulasan</span>
                                        <div class="d-flex align-items-center gap-1" id="star-rating-input">
                                            <button type="button" class="star-btn inactive" data-rating="1">★</button>
                                            <button type="button" class="star-btn inactive" data-rating="2">★</button>
                                            <button type="button" class="star-btn inactive" data-rating="3">★</button>
                                            <button type="button" class="star-btn inactive" data-rating="4">★</button>
                                            <button type="button" class="star-btn inactive" data-rating="5">★</button>
                                        </div>
                                    </div>
                                    <textarea class="dark-input" id="review-comment-input" rows="2" placeholder="Bagikan pengalaman Anda..." required style="resize: none;"></textarea>
                                    <button type="submit" class="btn-gold-full">Kirim Ulasan</button>
                                </form>
                            @else
                                <div class="review-card text-center mt-2" style="border-color: rgba(212, 175, 55, 0.35);">
                                    <p class="mb-2" style="font-size: 0.74rem; line-height: 1.45;">
                                        Ingin berbagi pengalaman di destinasi ini? Masuk terlebih dahulu untuk memberi rating &amp; ulasan.
                                    </p>
                                    <a href="{{ route('login') }}" class="btn-gold-full d-inline-block text-decoration-none">
                                        Masuk
                                    </a>
                                </div>
                            @endauth
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Ikon Filter Kategori + 2 Baris Pil (Kategori & Wilayah) -->
        <div class="category-filter-bar" id="category-filter-bar" role="group" aria-label="Filter wisata">
            <button type="button" class="btn-filter-toggle" id="category-filter-toggle" aria-expanded="false" aria-label="Tampilkan filter">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" stroke-linecap="round" stroke-linejoin="round"></path>
                </svg>
            </button>

            <div class="filter-rows-wrap panel-hidden" id="filter-rows-wrap">
                <div class="category-pills-list" id="category-pills-list">
                    <button type="button" class="category-pill" data-category="Pantai">Pantai</button>
                    <button type="button" class="category-pill" data-category="Alam">Alam</button>
                    <button type="button" class="category-pill" data-category="Sejarah">Sejarah</button>
                    <button type="button" class="category-pill" data-category="Religi">Religi</button>
                    <button type="button" class="category-pill" data-category="Rekreasi">Rekreasi</button>
                    <button type="button" class="category-pill" data-category="Budaya">Budaya</button>
                </div>

                <div class="category-pills-list" id="region-pills-list">
                    <button type="button" class="region-pill" data-region="Banda Aceh">Banda Aceh</button>
                    <button type="button" class="region-pill" data-region="Aceh Besar">Aceh Besar</button>
                </div>
            </div>
        </div>

        <!-- Kanan Atas: Tombol Tanya Assistant + Ikon Profil & Pop-up -->
        <div class="top-right-actions">
            <button type="button" class="btn-tanya-assistant" id="tanya-assistant-btn">
                Tanya Assistant
            </button>

            <div class="profile-menu-wrap" id="profile-menu-wrap">
                <button type="button" class="btn-profile-icon p-0 overflow-hidden" id="profile-menu-btn" aria-expanded="false" aria-label="Menu Profil">
                    @auth
                        @if(Auth::user()->avatar)
                            <img src="{{ asset('storage/' . Auth::user()->avatar) }}" alt="{{ Auth::user()->name }}" style="width:100%;height:100%;object-fit:cover;">
                        @else
                            <span class="fw-bold" style="font-size:0.9rem;">{{ strtoupper(substr(Auth::user()->name, 0, 1)) }}</span>
                        @endif
                    @else
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke-linecap="round" stroke-linejoin="round"></path>
                            <circle cx="12" cy="7" r="4" stroke-linecap="round" stroke-linejoin="round"></circle>
                        </svg>
                    @endauth
                </button>

                <!-- Pop-up Profil Kecil di Bawah Ikon -->
                <div class="profile-dropdown panel-hidden" id="profile-dropdown">
                    @auth
                        <div class="profile-dropdown-header">
                            <form action="{{ route('profile.avatar') }}" method="POST" enctype="multipart/form-data" id="avatar-upload-form" class="m-0">
                                @csrf
                                <label for="avatar-file-input" class="profile-avatar overflow-hidden m-0" style="cursor:pointer;" title="Klik untuk ganti foto profil">
                                    @if(Auth::user()->avatar)
                                        <img src="{{ asset('storage/' . Auth::user()->avatar) }}" alt="{{ Auth::user()->name }}" style="width:100%;height:100%;object-fit:cover;">
                                    @else
                                        {{ strtoupper(substr(Auth::user()->name, 0, 1)) }}
                                    @endif
                                </label>
                                <input type="file" name="avatar" id="avatar-file-input" accept="image/*" class="d-none" onchange="document.getElementById('avatar-upload-form').submit()">
                            </form>

                            <div class="profile-user-info">
                                <div class="d-flex align-items-center gap-1">
                                    <span class="profile-user-name">{{ Auth::user()->name }}</span>
                                    @if(Auth::user()->role === 'admin')
                                        <span class="profile-role-badge">Admin</span>
                                    @endif
                                </div>
                                <span class="profile-user-email">{{ Auth::user()->email }}</span>
                            </div>
                        </div>

                        <div class="profile-dropdown-divider"></div>

                        <div class="profile-dropdown-actions">
                            @if(Auth::user()->role === 'admin')
                                <a href="{{ route('admin.dashboard') }}" class="profile-action-item">
                                    <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                                        <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                                        <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                                        <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                                    </svg>
                                    Dashboard Admin
                                </a>
                            @endif

                            <a href="{{ route('register') }}" class="profile-action-item">
                                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke-linecap="round" stroke-linejoin="round"></path>
                                    <circle cx="8.5" cy="7" r="4"></circle>
                                    <line x1="20" y1="8" x2="20" y2="14"></line>
                                    <line x1="23" y1="11" x2="17" y2="11"></line>
                                </svg>
                                Tambah akun lain
                            </a>

                            <form action="{{ route('logout') }}" method="POST" class="m-0">
                                @csrf
                                <button type="submit" class="profile-action-item profile-logout-btn">
                                    <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke-linecap="round" stroke-linejoin="round"></path>
                                        <polyline points="16 17 21 12 16 7" stroke-linecap="round" stroke-linejoin="round"></polyline>
                                        <line x1="21" y1="12" x2="9" y2="12" stroke-linecap="round" stroke-linejoin="round"></line>
                                    </svg>
                                    Keluar
                                </button>
                            </form>
                        </div>
                    @else
                        <div class="profile-guest-box">
                            <p class="mb-2" style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.45;">
                                Masuk untuk memberi rating, ulasan, dan menyimpan pengalaman wisata Anda.
                            </p>
                            <a href="{{ route('login') }}" class="btn-gold-full d-block text-decoration-none mb-2">
                                Masuk
                            </a>
                            <a href="{{ route('register') }}" class="profile-action-item justify-content-center" style="font-size: 0.76rem;">
                                Daftar akun baru
                            </a>
                        </div>
                    @endauth
                </div>
            </div>
        </div>

        <!-- Pop-up Chat AI Assistant (Kanan) -->
        <div class="assistant-panel panel-hidden" id="assistant-chat-popup">
            <div class="chat-header">
                <div class="d-flex align-items-center gap-2">
                    <span class="status-dot"></span>
                    <span class="fw-semibold" style="font-size: 0.78rem;">Aceh Explorer</span>
                </div>
                <button type="button" class="btn-clear-search position-static" id="close-assistant-btn" aria-label="Tutup chat">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                        <path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                </button>
            </div>

            <div class="chat-messages" id="chat-messages">
                <div class="d-flex flex-column align-items-start">
                    <span class="meta-label mb-1">Assistant</span>
                    <div class="chat-bubble-ai">
                        Halo! Saya siap membantu merencanakan rute wisata Aceh Anda. Ingin rekomendasi destinasi di Banda Aceh dan Aceh Besar?
                    </div>
                </div>
            </div>

            <form class="chat-footer" id="chat-form">
                <input type="text" class="chat-input-pill" id="chat-input" placeholder="Tanya rute atau wisata...">
                <button type="submit" class="btn-send-chat">Kirim</button>
            </form>
        </div>

        <!-- Peta OpenStreetMap Asli (Full-Screen) -->
        <div id="map"></div>
    </div>

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
        window.initialDestinations = @json($destinations);
    </script>
    <script src="{{ asset('js/peta.js') }}"></script>
</body>
</html>
