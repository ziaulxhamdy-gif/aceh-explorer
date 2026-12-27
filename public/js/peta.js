document.addEventListener('DOMContentLoaded', () => {
    // 1. Inisialisasi Peta OpenStreetMap Asli (Pusat di Banda Aceh)
    const map = L.map('map', {
        zoomControl: false
    }).setView([5.5535, 95.3175], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // 2. Ikon Pin Warna Merah
    const redIcon = new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    // 3. Data Contoh Destinasi (ringkas & siap masuk database)
    const destinasiList = [
        {
            id: 1,
            nama: 'Masjid Raya Baiturrahman',
            kategori: 'Religi',
            wilayah: 'Banda Aceh',
            lat: 5.5535,
            lng: 95.3175,
            alamat: 'Jl. Moh. Jam No.1, Kp. Baru, Kec. Baiturrahman, Kota Banda Aceh, Aceh',
            jam: '08.00 - 17.00 WIB',
            deskripsi: 'Masjid bersejarah dan ikon kebanggaan masyarakat Aceh yang memadukan arsitektur megah dengan kubah hitam khasnya.',
            gambar: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80',
            ulasan: [
                { nama: 'Siti Rahma', rating: 5, komentar: 'Suasana sangat tenang dan arsitekturnya luar biasa megah, wajib dikunjungi saat di Banda Aceh.' },
                { nama: 'Ahmad Fauzi', rating: 5, komentar: 'Area pelataran bersih dan nyaman untuk beribadah maupun berfoto di sore hari.' },
                { nama: 'Nadia Putri', rating: 4, komentar: 'Sangat bersejarah dan mudah diakses dari pusat kota.' }
            ]
        },
        {
            id: 2,
            nama: 'Museum Tsunami Aceh',
            kategori: 'Sejarah',
            wilayah: 'Banda Aceh',
            lat: 5.5476,
            lng: 95.3121,
            alamat: 'Jl. Sultan Iskandar Muda No.3, Sukaramai, Kec. Baiturrahman, Kota Banda Aceh',
            jam: '09.00 - 16.00 WIB',
            deskripsi: 'Museum edukasi dan monumen simbolis untuk mengenang peristiwa tsunami Aceh 2004 sekaligus pusat pembelajaran mitigasi bencana.',
            gambar: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=600&q=80',
            ulasan: [
                { nama: 'Rizky Pratama', rating: 5, komentar: 'Sangat edukatif dan menyentuh hati. Desain bangunannya luar biasa.' }
            ]
        },
        {
            id: 3,
            nama: 'Pantai Ulee Lheue',
            kategori: 'Pantai',
            wilayah: 'Banda Aceh',
            lat: 5.5624,
            lng: 95.2846,
            alamat: 'Kec. Meuraxa, Kota Banda Aceh, Aceh',
            jam: '06.00 - 20.00 WIB',
            deskripsi: 'Destinasi pantai populer untuk menikmati pemandangan matahari terbenam serta dermaga penyeberangan menuju Pulau Weh.',
            gambar: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
            ulasan: [
                { nama: 'Sarah Wijaya', rating: 5, komentar: 'Sunset di sini indah sekali, banyak jajanan lokal di pinggir pantai.' }
            ]
        },
        {
            id: 4,
            nama: 'Pantai Lampuuk',
            kategori: 'Pantai',
            wilayah: 'Aceh Besar',
            lat: 5.4903,
            lng: 95.2361,
            alamat: 'Kec. Lhoknga, Kabupaten Aceh Besar, Aceh',
            jam: '07.00 - 18.00 WIB',
            deskripsi: 'Pantai berpasir putih dengan ombak tenang dan pemandangan tebing hijau yang menjadi primadona wisata Aceh Besar.',
            gambar: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
            ulasan: [
                { nama: 'Rina Lestari', rating: 5, komentar: 'Airnya jernih dan pasirnya bersih sekali.' }
            ]
        }
    ];

    // Elemen Search Bar, Dropdown & Detail Pop-up
    const searchBarPanel = document.getElementById('search-bar-panel');
    const searchInput = document.getElementById('map-search-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const historyDropdown = document.getElementById('search-history-dropdown');

    const detailPanel = document.getElementById('destination-detail-panel');
    const closeDetailBtn = document.getElementById('close-detail-btn');
    const detailImage = document.getElementById('detail-image');
    const detailTitle = document.getElementById('detail-title');
    const detailCategory = document.getElementById('detail-category');
    const detailRegion = document.getElementById('detail-region');
    const detailHeaderStars = document.getElementById('detail-header-stars');
    const detailHeaderRating = document.getElementById('detail-header-rating');
    const detailHeaderCount = document.getElementById('detail-header-count');
    const btnLihatRute = document.getElementById('btn-lihat-rute');

    const detailDesc = document.getElementById('detail-desc');
    const detailAddress = document.getElementById('detail-address');
    const detailHours = document.getElementById('detail-hours');

    const reviewsList = document.getElementById('reviews-list');
    const reviewAvg = document.getElementById('review-avg');
    const reviewCount = document.getElementById('review-count');

    const tabBtnDetail = document.getElementById('tab-btn-detail');
    const tabBtnReviews = document.getElementById('tab-btn-reviews');
    const tabPanelDetail = document.getElementById('tab-panel-detail');
    const tabPanelReviews = document.getElementById('tab-panel-reviews');

    const HISTORY_KEY = 'aceh_explorer_search_history';
    let activeDestinasi = null;
    let activeCategory = null;
    let activeRegion = null;
    const markers = [];

    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveHistory(destName) {
        let history = getHistory().filter((name) => name !== destName);
        history.unshift(destName);
        if (history.length > 6) history = history.slice(0, 6);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }

    function removeHistoryItem(destName) {
        const history = getHistory().filter((name) => name !== destName);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        renderHistory();
    }

    // Tampilkan riwayat pencarian (saat input kosong)
    function renderHistory() {
        const history = getHistory();
        historyDropdown.innerHTML = '';

        if (!history.length) {
            historyDropdown.classList.add('panel-hidden');
            return;
        }

        history.forEach((name) => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <span class="history-marker-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path d="M12 21s-7-5.686-7-11a7 7 0 1114 0c0 5.314-7 11-7 11z" stroke-linecap="round" stroke-linejoin="round"></path>
                        <circle cx="12" cy="10" r="2.5"></circle>
                    </svg>
                </span>
                <div class="history-text-wrap">
                    <span class="history-name">${name}</span>
                </div>
                <button type="button" class="history-remove-btn" aria-label="Hapus dari riwayat">
                    <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                        <path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                </button>
            `;

            item.addEventListener('click', (e) => {
                if (e.target.closest('.history-remove-btn')) return;
                const found = destinasiList.find((d) => d.nama === name);
                if (found) {
                    searchInput.value = found.nama;
                    updateClearBtn();
                    historyDropdown.classList.add('panel-hidden');
                    openDestinationDetail(found);
                    applyFilters();
                }
            });

            item.querySelector('.history-remove-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                removeHistoryItem(name);
            });

            historyDropdown.appendChild(item);
        });

        historyDropdown.classList.remove('panel-hidden');
    }

    // Tampilkan saran destinasi saat mengetik
    function renderSuggestions(query) {
        const q = query.toLowerCase().trim();
        const matches = destinasiList.filter((d) =>
            d.nama.toLowerCase().includes(q) ||
            d.kategori.toLowerCase().includes(q) ||
            d.wilayah.toLowerCase().includes(q)
        );

        historyDropdown.innerHTML = '';

        if (!matches.length) {
            const empty = document.createElement('div');
            empty.className = 'history-item';
            empty.style.cursor = 'default';
            empty.innerHTML = `<span class="history-sub">Tidak ditemukan destinasi untuk "${query}"</span>`;
            historyDropdown.appendChild(empty);
            historyDropdown.classList.remove('panel-hidden');
            return;
        }

        matches.forEach((dest) => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <span class="history-marker-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path d="M12 21s-7-5.686-7-11a7 7 0 1114 0c0 5.314-7 11-7 11z" stroke-linecap="round" stroke-linejoin="round"></path>
                        <circle cx="12" cy="10" r="2.5"></circle>
                    </svg>
                </span>
                <div class="history-text-wrap">
                    <span class="history-name">${dest.nama}</span>
                    <span class="history-sub">${dest.kategori} · ${dest.wilayah}</span>
                </div>
            `;

            item.addEventListener('click', () => {
                searchInput.value = dest.nama;
                updateClearBtn();
                historyDropdown.classList.add('panel-hidden');
                openDestinationDetail(dest);
                applyFilters();
            });

            historyDropdown.appendChild(item);
        });

        historyDropdown.classList.remove('panel-hidden');
    }

    function updateClearBtn() {
        clearSearchBtn.classList.toggle('panel-hidden', searchInput.value.trim() === '');
    }

    function switchTab(tabName) {
        const isDetail = tabName === 'detail';
        tabBtnDetail.classList.toggle('active', isDetail);
        tabBtnDetail.setAttribute('aria-selected', String(isDetail));
        tabPanelDetail.classList.toggle('panel-hidden', !isDetail);

        tabBtnReviews.classList.toggle('active', !isDetail);
        tabBtnReviews.setAttribute('aria-selected', String(!isDetail));
        tabPanelReviews.classList.toggle('panel-hidden', isDetail);
    }

    tabBtnDetail.addEventListener('click', () => switchTab('detail'));
    tabBtnReviews.addEventListener('click', () => switchTab('reviews'));

    function renderReviews(dest) {
        reviewsList.innerHTML = '';
        let sum = 0;
        dest.ulasan.forEach((u) => {
            sum += u.rating;
            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <div class="d-flex align-items-center justify-content-between mb-1">
                    <span class="fw-semibold" style="font-size: 0.75rem;">${u.nama}</span>
                    <span style="font-size: 0.7rem; color: var(--gold);">${'★'.repeat(u.rating)}${'☆'.repeat(5 - u.rating)}</span>
                </div>
                <p class="mb-0" style="font-size: 0.7rem; color: rgba(245,242,235,0.8); line-height: 1.45;">${u.komentar}</p>
            `;
            reviewsList.appendChild(card);
        });

        const count = dest.ulasan.length;
        const avg = count ? (sum / count).toFixed(1) : '0.0';
        const roundedStars = count ? Math.round(sum / count) : 0;

        reviewAvg.textContent = `${avg} ★`;
        reviewCount.textContent = `(${count} ulasan)`;
        detailHeaderStars.textContent = '★'.repeat(roundedStars) + '☆'.repeat(5 - roundedStars);
        detailHeaderRating.textContent = avg;
        detailHeaderCount.textContent = `(${count} ulasan)`;
    }

    function openDestinationDetail(dest) {
        activeDestinasi = dest;
        saveHistory(dest.nama);

        detailImage.src = dest.gambar;
        detailImage.alt = dest.nama;
        detailTitle.textContent = dest.nama;
        detailCategory.textContent = dest.kategori;
        detailRegion.textContent = dest.wilayah;
        detailDesc.textContent = dest.deskripsi;
        detailAddress.textContent = dest.alamat;
        detailHours.textContent = dest.jam;

        renderReviews(dest);

        switchTab('detail');
        historyDropdown.classList.add('panel-hidden');
        detailPanel.classList.remove('panel-hidden');

        map.panTo([dest.lat, dest.lng]);
    }

    destinasiList.forEach((dest) => {
        const marker = L.marker([dest.lat, dest.lng], { icon: redIcon }).addTo(map);
        marker.bindTooltip(dest.nama, {
            direction: 'top',
            offset: [0, -38],
            className: 'gmaps-tooltip'
        });

        marker.on('click', () => openDestinationDetail(dest));
        markers.push({ dest, marker });
    });

    btnLihatRute.addEventListener('click', () => {
        if (!activeDestinasi) return;
        const url = `https://www.google.com/maps/dir/?api=1&destination=${activeDestinasi.lat},${activeDestinasi.lng}`;
        window.open(url, '_blank');
    });

    // Tutup Pop-up Detail dari tombol lingkaran di samping
    closeDetailBtn.addEventListener('click', () => {
        detailPanel.classList.add('panel-hidden');
    });

    // Tombol X di Search Bar untuk batal mencari / mengosongkan input
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        updateClearBtn();
        applyFilters();
        historyDropdown.classList.add('panel-hidden');
        searchInput.focus();
    });

    // 4. Filter Pin & Event Search Bar
    function applyFilters() {
        const q = searchInput.value.toLowerCase().trim();
        markers.forEach(({ dest, marker }) => {
            const matchSearch = !q ||
                dest.nama.toLowerCase().includes(q) ||
                dest.kategori.toLowerCase().includes(q) ||
                dest.wilayah.toLowerCase().includes(q) ||
                dest.alamat.toLowerCase().includes(q);
            const matchCategory = !activeCategory || dest.kategori === activeCategory;
            const matchRegion = !activeRegion || dest.wilayah === activeRegion;

            if (matchSearch && matchCategory && matchRegion) {
                if (!map.hasLayer(marker)) marker.addTo(map);
            } else {
                if (map.hasLayer(marker)) map.removeLayer(marker);
            }
        });
    }

    searchInput.addEventListener('focus', () => {
        const q = searchInput.value.trim();
        if (q !== '') {
            renderSuggestions(q);
        } else if (detailPanel.classList.contains('panel-hidden')) {
            renderHistory();
        }
    });

    searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim();
        updateClearBtn();
        applyFilters();

        if (q !== '') {
            renderSuggestions(q);
        } else if (detailPanel.classList.contains('panel-hidden')) {
            renderHistory();
        } else {
            historyDropdown.classList.add('panel-hidden');
        }
    });

    // Tekan Enter pada search bar
    searchInput.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const q = searchInput.value.toLowerCase().trim();
        if (!q) return;

        historyDropdown.classList.add('panel-hidden');
        applyFilters();

        const matches = destinasiList.filter((d) =>
            d.nama.toLowerCase().includes(q) ||
            d.kategori.toLowerCase().includes(q) ||
            d.wilayah.toLowerCase().includes(q)
        );

        if (matches.length === 1) {
            // Jika hanya cocok 1 destinasi -> langsung buka pop-up detail
            openDestinationDetail(matches[0]);
        } else if (matches.length > 1) {
            // Jika cocok lebih dari 1 (misal "pantai") -> tutup pop-up detail dan tampilkan semua pin yang cocok
            detailPanel.classList.add('panel-hidden');
            const group = L.featureGroup(
                markers.filter(({ dest }) => matches.includes(dest)).map(({ marker }) => marker)
            );
            map.fitBounds(group.getBounds().pad(0.25));
        }
    });

    document.addEventListener('click', (e) => {
        if (!searchBarPanel.contains(e.target) && !historyDropdown.contains(e.target)) {
            historyDropdown.classList.add('panel-hidden');
        }
    });

    const filterToggleBtn = document.getElementById('category-filter-toggle');
    const filterRowsWrap = document.getElementById('filter-rows-wrap');
    const categoryPills = document.querySelectorAll('.category-pill');
    const regionPills = document.querySelectorAll('.region-pill');

    filterToggleBtn.addEventListener('click', () => {
        const isHidden = filterRowsWrap.classList.contains('panel-hidden');
        filterRowsWrap.classList.toggle('panel-hidden', !isHidden);
        filterToggleBtn.classList.toggle('active', isHidden);
        filterToggleBtn.setAttribute('aria-expanded', String(isHidden));
    });

    categoryPills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const selected = pill.dataset.category;
            if (activeCategory === selected) {
                activeCategory = null;
                pill.classList.remove('active');
            } else {
                categoryPills.forEach((b) => b.classList.remove('active'));
                pill.classList.add('active');
                activeCategory = selected;
            }
            applyFilters();
        });
    });

    regionPills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const selected = pill.dataset.region;
            if (activeRegion === selected) {
                activeRegion = null;
                pill.classList.remove('active');
            } else {
                regionPills.forEach((b) => b.classList.remove('active'));
                pill.classList.add('active');
                activeRegion = selected;
            }
            applyFilters();
        });
    });

    // 5. Form Rating & Ulasan (Hanya aktif jika pengguna sudah login)
    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        const starBtns = document.querySelectorAll('.star-btn');
        const reviewCommentInput = document.getElementById('review-comment-input');
        let selectedRating = 0;

        function updateStars(val) {
            starBtns.forEach((b) => {
                b.classList.toggle('inactive', parseInt(b.dataset.rating, 10) > val);
            });
        }

        starBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                selectedRating = parseInt(btn.dataset.rating, 10);
                updateStars(selectedRating);
            });
        });

        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!activeDestinasi) return;
            const komentar = reviewCommentInput.value.trim();
            if (!komentar) return;

            if (selectedRating === 0) {
                alert('Silakan pilih rating bintang terlebih dahulu.');
                return;
            }

            activeDestinasi.ulasan.unshift({
                nama: 'Pengunjung',
                rating: selectedRating,
                komentar
            });

            renderReviews(activeDestinasi);
            reviewCommentInput.value = '';
            selectedRating = 0;
            updateStars(0);
        });
    }

    // 6. Toggle Pop-up Chat AI Assistant
    const tanyaBtn = document.getElementById('tanya-assistant-btn');
    const chatPopup = document.getElementById('assistant-chat-popup');
    const closeAssistantBtn = document.getElementById('close-assistant-btn');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    tanyaBtn.addEventListener('click', () => {
        chatPopup.classList.toggle('panel-hidden');
        if (!chatPopup.classList.contains('panel-hidden')) chatInput.focus();
    });

    closeAssistantBtn.addEventListener('click', () => {
        chatPopup.classList.add('panel-hidden');
    });

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;

        const userMsg = document.createElement('div');
        userMsg.className = 'chat-bubble-user';
        userMsg.textContent = text;
        chatMessages.appendChild(userMsg);

        chatInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
});
