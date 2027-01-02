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

    // Helper Format Jam Operasional (Buka 24 Jam & Tidak Diketahui)
    function formatJamOperasional(dest) {
        const rawJam = (dest.jam || '').trim();
        const buka = (dest.jam_buka || '').slice(0, 5);
        const tutup = (dest.jam_tutup || '').slice(0, 5);

        if ((buka === '00:00' && tutup === '23:59') || rawJam.includes('00.00 - 23.59') || rawJam.includes('00:00 - 23:59')) {
            return 'Buka 24 Jam';
        }
        if ((buka === '00:00' && tutup === '00:00') || rawJam.includes('00.00 - 00.00') || rawJam.includes('00:00 - 00:00')) {
            return 'Tidak Diketahui';
        }
        if (buka && tutup) {
            return `${buka.replace(':', '.')} - ${tutup.replace(':', '.')} WIB`;
        }
        return rawJam || 'Tidak Diketahui';
    }

    // 3. Data Destinasi Dinamis dari Database MySQL
    const destinasiList = window.initialDestinations || [];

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
    const DEFAULT_CENTER = [5.5535, 95.3175]; // Fallback Pusat Kota Banda Aceh
    let activeDestinasi = null;
    let activeCategory = null;
    let activeRegion = null;
    const markers = [];

    // ================= DETEKSI LOKASI USER OTOMATIS =================
    let userCoords = DEFAULT_CENTER;
    let hasUserGps = false;
    let userMarker = null;

    function updateUserMarker(coords, label = 'Lokasi Anda') {
        if (userMarker) {
            map.removeLayer(userMarker);
        }
        const userIcon = L.divIcon({
            className: 'ai-user-location-icon',
            html: '<div></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
        userMarker = L.marker(coords, { icon: userIcon })
            .bindTooltip(label, { direction: 'top', offset: [0, -10] })
            .addTo(map);
    }

    function showLocationBanner(message) {
        let banner = document.getElementById('location-permission-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'location-permission-banner';
            banner.className = 'location-banner';
            document.body.appendChild(banner);
        }
        banner.innerHTML = `
            <span>${message}</span>
            <button type="button" id="retry-location-btn">Coba Lagi</button>
            <button type="button" id="close-location-banner" aria-label="Tutup">&times;</button>
        `;
        banner.classList.remove('panel-hidden');

        banner.querySelector('#retry-location-btn').onclick = () => requestUserLocation(true);
        banner.querySelector('#close-location-banner').onclick = () => banner.classList.add('panel-hidden');
    }

    function hideLocationBanner() {
        const banner = document.getElementById('location-permission-banner');
        if (banner) banner.classList.add('panel-hidden');
    }

    function requestUserLocation(isManualRetry = false) {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                resolve(DEFAULT_CENTER);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    userCoords = [pos.coords.latitude, pos.coords.longitude];
                    hasUserGps = true;
                    updateUserMarker(userCoords, 'Lokasi Anda');
                    hideLocationBanner();
                    if (isManualRetry) {
                        map.panTo(userCoords);
                    }
                    resolve(userCoords);
                },
                (err) => {
                    if (err.code === err.PERMISSION_DENIED) {
                        showLocationBanner(
                            'Akses lokasi ditolak. Jika salah pencet, klik ikon setelan di kiri URL browser → Izinkan Lokasi, lalu klik Coba Lagi.'
                        );
                    }
                    resolve(DEFAULT_CENTER);
                },
                { enableHighAccuracy: true, timeout: 6000 }
            );
        });
    }

    // Minta akses lokasi langsung saat user masuk ke /peta
    requestUserLocation(false);

    // ================= LAYER RUTE (AI & TOMBOL LIHAT RUTE) =================
    let aiRouteLayer = L.layerGroup().addTo(map);
    let activeRouteBtn = null; // Melacak tombol "Lihat Rute" chat yang sedang aktif
    let hiddenMarkersForRoute = []; // Menyimpan pin merah yang disembunyikan sementara saat tour AI

    function resetActiveRouteBtn() {
        if (activeRouteBtn) {
            activeRouteBtn.textContent = 'Lihat Rute';
            activeRouteBtn.classList.remove('active');
            activeRouteBtn = null;
        }
    }

    function restoreHiddenMarkers() {
        hiddenMarkersForRoute.forEach((marker) => {
            if (!map.hasLayer(marker)) {
                marker.addTo(map);
            }
        });
        hiddenMarkersForRoute = [];
        applyFilters();
    }

    function clearAiRoute() {
        aiRouteLayer.clearLayers();
        restoreHiddenMarkers();
        resetActiveRouteBtn();
    }

    // Helper menggambar 1 garis rute jalan raya (OSRM) dari startCoords ke targetDest
    async function drawSingleSegment(startCoords, targetDest) {
        const coordsParam = `${startCoords[1]},${startCoords[0]};${targetDest.lng},${targetDest.lat}`;
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`;

        try {
            const res = await fetch(osrmUrl);
            const data = await res.json();

            if (data.code === 'Ok' && data.routes?.[0]?.geometry) {
                const routeLine = L.geoJSON(data.routes[0].geometry, {
                    style: {
                        color: '#132219',
                        weight: 5,
                        opacity: 0.92
                    }
                }).addTo(aiRouteLayer);

                map.fitBounds(routeLine.getBounds().pad(0.3));
                return;
            }
        } catch (err) {
            // Fallback garis putus-putus jika OSRM sedang lambat
        }

        const fallbackLine = L.polyline([startCoords, [targetDest.lat, targetDest.lng]], {
            color: '#132219',
            weight: 4,
            dashArray: '8, 8'
        }).addTo(aiRouteLayer);

        map.fitBounds(fallbackLine.getBounds().pad(0.3));
    }

    async function drawAiRoute(routeIds, activeIndex = 0) {
        aiRouteLayer.clearLayers();
        restoreHiddenMarkers();

        if (!Array.isArray(routeIds) || routeIds.length === 0) return;

        // Urutkan destinasi sesuai routeIds dari AI
        const orderedDests = routeIds
            .map((id) => destinasiList.find((d) => Number(d.id) === Number(id)))
            .filter(Boolean);

        if (orderedDests.length === 0) return;

        const targetIdx = Math.max(0, Math.min(activeIndex, orderedDests.length - 1));
        const targetDest = orderedDests[targetIdx];
        const isMultiTour = orderedDests.length >= 2;

        // 1. Jika TOUR (>= 2 destinasi): sembunyikan pin merah & ganti dengan angka tepat di koordinatnya
        //    Jika hanya 1 rekomendasi wisata: biarkan pin merah aslinya tetap tampil
        if (isMultiTour) {
            orderedDests.forEach((dest, idx) => {
                const foundMarkerObj = markers.find((m) => Number(m.dest.id) === Number(dest.id));
                if (foundMarkerObj && map.hasLayer(foundMarkerObj.marker)) {
                    map.removeLayer(foundMarkerObj.marker);
                    hiddenMarkersForRoute.push(foundMarkerObj.marker);
                }

                const isTarget = idx === targetIdx;
                const numIcon = L.divIcon({
                    className: isTarget ? 'ai-route-number-icon active' : 'ai-route-number-icon',
                    html: `<div>${idx + 1}</div>`,
                    iconSize: [28, 28],
                    iconAnchor: [14, 14]
                });

                const numMarker = L.marker([dest.lat, dest.lng], { icon: numIcon })
                    .bindTooltip(`${idx + 1}. ${dest.nama}${isTarget ? ' (Tujuan saat ini)' : ''}`, {
                        direction: 'top',
                        offset: [0, -14]
                    })
                    .addTo(aiRouteLayer);

                numMarker.on('click', () => {
                    historyDropdown.classList.add('panel-hidden');
                    openDestinationDetail(dest, false);
                });
            });
        }

        // 2. Tentukan titik awal: lokasi user (jika tujuan #1) atau destinasi sebelumnya
        let startCoords;
        if (targetIdx === 0) {
            startCoords = hasUserGps ? userCoords : await requestUserLocation(false);
            updateUserMarker(startCoords, hasUserGps ? 'Lokasi Anda' : 'Pusat Kota Banda Aceh');
        } else {
            const prevDest = orderedDests[targetIdx - 1];
            startCoords = [prevDest.lat, prevDest.lng];
        }

        // 3. Gambar HANYA 1 garis rute aktif menuju targetDest
        await drawSingleSegment(startCoords, targetDest);
    }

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
                    openDestinationDetail(found, true);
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
                openDestinationDetail(dest, true);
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
        const ulasan = Array.isArray(dest.ulasan) ? dest.ulasan : [];
        ulasan.forEach((u) => {
            sum += u.rating;
            const inisial = (u.nama || 'U').charAt(0).toUpperCase();
            const avatarHtml = u.avatar
                ? `<img src="${u.avatar}" alt="${u.nama}" class="review-avatar-img">`
                : `<span class="review-avatar-initial">${inisial}</span>`;

            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <div class="d-flex align-items-center gap-2 mb-2">
                    <div class="review-avatar-wrap">${avatarHtml}</div>
                    <div class="d-flex flex-column" style="min-width:0; flex:1;">
                        <span class="fw-semibold text-truncate" style="font-size: 0.76rem;">${u.nama}</span>
                        <span style="font-size: 0.68rem; color: var(--gold); line-height:1;">${'★'.repeat(u.rating)}${'☆'.repeat(5 - u.rating)}</span>
                    </div>
                </div>
                <p class="mb-0" style="font-size: 0.72rem; line-height: 1.45;">${u.komentar}</p>
            `;
            reviewsList.appendChild(card);
        });

        const count = ulasan.length;
        const avg = count ? (sum / count).toFixed(1) : '0.0';
        const roundedStars = count ? Math.round(sum / count) : 0;

        reviewAvg.textContent = `${avg} ★`;
        reviewCount.textContent = `(${count} ulasan)`;
        detailHeaderStars.textContent = '★'.repeat(roundedStars) + '☆'.repeat(5 - roundedStars);
        detailHeaderRating.textContent = avg;
        detailHeaderCount.textContent = `(${count} ulasan)`;
    }

    // fromSearch = true hanya saat dipilih dari kolom pencarian / Enter
    function openDestinationDetail(dest, fromSearch = false) {
        activeDestinasi = dest;
        if (fromSearch) {
            saveHistory(dest.nama);
        }

        detailImage.src = dest.gambar;
        detailImage.alt = dest.nama;
        detailTitle.textContent = dest.nama;
        detailCategory.textContent = dest.kategori;
        detailRegion.textContent = dest.wilayah;
        detailDesc.textContent = dest.deskripsi;
        detailAddress.textContent = dest.alamat;
        detailHours.textContent = formatJamOperasional(dest);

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

        marker.on('click', () => {
            historyDropdown.classList.add('panel-hidden');
            openDestinationDetail(dest, false);
        });
        markers.push({ dest, marker });
    });

    // Tombol "Lihat Rute" di panel detail (tanpa angka 1, tetap di web)
    btnLihatRute.addEventListener('click', async () => {
        if (!activeDestinasi) return;

        clearAiRoute();
        const startCoords = hasUserGps ? userCoords : await requestUserLocation(false);
        updateUserMarker(startCoords, hasUserGps ? 'Lokasi Anda' : 'Pusat Kota Banda Aceh');

        await drawSingleSegment(startCoords, activeDestinasi);
    });

    closeDetailBtn.addEventListener('click', () => {
        detailPanel.classList.add('panel-hidden');
        clearAiRoute();
    });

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
            if (hiddenMarkersForRoute.includes(marker)) {
                return; // Tetap sembunyikan jika sedang diganti angka oleh tour AI
            }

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
            openDestinationDetail(matches[0], true);
        } else if (matches.length > 1) {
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

        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!activeDestinasi) return;
            const komentar = reviewCommentInput.value.trim();
            if (!komentar) return;

            if (selectedRating === 0) {
                alert('Silakan pilih rating bintang terlebih dahulu.');
                return;
            }

            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            try {
                const res = await fetch(`/destinations/${activeDestinasi.id}/reviews`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify({
                        rating: selectedRating,
                        komentar
                    })
                });

                if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    alert(err.message || 'Gagal menyimpan ulasan. Pastikan Anda sudah login.');
                    return;
                }

                const data = await res.json();

                if (!Array.isArray(activeDestinasi.ulasan)) {
                    activeDestinasi.ulasan = [];
                }

                activeDestinasi.ulasan.unshift(data.review);
                renderReviews(activeDestinasi);

                reviewCommentInput.value = '';
                selectedRating = 0;
                updateStars(0);
            } catch (error) {
                alert('Terjadi kesalahan jaringan saat mengirim ulasan.');
            }
        });
    }

    // 6. Toggle Pop-up Chat AI Assistant
    const tanyaBtn = document.getElementById('tanya-assistant-btn');
    const chatPopup = document.getElementById('assistant-chat-popup');
    const closeAssistantBtn = document.getElementById('close-assistant-btn');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    // Simpan riwayat percakapan selama halaman dibuka agar AI ingat konteks
    const chatHistory = [];

    // 7. Toggle Pop-up Profil Kanan Atas
    const profileMenuWrap = document.getElementById('profile-menu-wrap');
    const profileMenuBtn = document.getElementById('profile-menu-btn');
    const profileDropdown = document.getElementById('profile-dropdown');

    tanyaBtn.addEventListener('click', () => {
        chatPopup.classList.toggle('panel-hidden');
        if (!chatPopup.classList.contains('panel-hidden')) {
            chatInput.focus();
            if (profileDropdown) {
                profileDropdown.classList.add('panel-hidden');
                profileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        }
    });

    closeAssistantBtn.addEventListener('click', () => {
        chatPopup.classList.add('panel-hidden');
        clearAiRoute();
    });

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;

        // Tampilkan pesan user
        const userMsg = document.createElement('div');
        userMsg.className = 'chat-bubble-user';
        userMsg.textContent = text;
        chatMessages.appendChild(userMsg);

        chatInput.value = '';
        chatInput.disabled = true;

        // Wrapper + label "Assistant" + bubble AI
        const botWrap = document.createElement('div');
        botWrap.className = 'd-flex flex-column align-items-start';

        const botLabel = document.createElement('span');
        botLabel.className = 'meta-label mb-1';
        botLabel.textContent = 'Assistant';

        const botBubble = document.createElement('div');
        botBubble.className = 'chat-bubble-ai';
        botBubble.textContent = 'Sedang mengetik...';

        botWrap.appendChild(botLabel);
        botWrap.appendChild(botBubble);
        chatMessages.appendChild(botWrap);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

        try {
            const res = await fetch('/assistant/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    message: text,
                    history: chatHistory
                })
            });

            const data = await res.json().catch(() => ({}));
            const replyText = data.reply || 'Maaf, terjadi kendala saat memproses jawaban.';
            botBubble.style.whiteSpace = 'pre-line';
            botBubble.textContent = replyText;

            // Simpan ke riwayat percakapan jika request berhasil
            if (res.ok) {
                chatHistory.push({ role: 'user', text: text });
                chatHistory.push({ role: 'model', text: replyText });

                // Tambahkan tombol "Lihat Rute" tepat di bawah teks bubble AI jika ada route_ids
                if (Array.isArray(data.route_ids) && data.route_ids.length >= 1) {
                    const routeIds = data.route_ids;
                    const activeIdx = data.active_index ?? 0;

                    const toggleRouteBtn = document.createElement('button');
                    toggleRouteBtn.type = 'button';
                    toggleRouteBtn.className = 'btn-chat-route-toggle';
                    toggleRouteBtn.textContent = 'Lihat Rute';

                    toggleRouteBtn.addEventListener('click', async () => {
                        if (activeRouteBtn === toggleRouteBtn) {
                            clearAiRoute();
                            return;
                        }

                        clearAiRoute();
                        activeRouteBtn = toggleRouteBtn;
                        toggleRouteBtn.textContent = 'Tutup Rute';
                        toggleRouteBtn.classList.add('active');

                        await drawAiRoute(routeIds, activeIdx);
                    });

                    botBubble.appendChild(toggleRouteBtn);
                }
            }
        } catch (error) {
            botBubble.textContent = 'Maaf, gagal terhubung ke server. Silakan coba lagi.';
        } finally {
            chatInput.disabled = false;
            chatInput.focus();
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    });

    if (profileMenuBtn && profileDropdown) {
        profileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isHidden = profileDropdown.classList.contains('panel-hidden');
            profileDropdown.classList.toggle('panel-hidden', !isHidden);
            profileMenuBtn.setAttribute('aria-expanded', String(isHidden));
            if (isHidden && chatPopup) {
                chatPopup.classList.add('panel-hidden');
            }
        });

        document.addEventListener('click', (e) => {
            if (!profileMenuWrap.contains(e.target)) {
                profileDropdown.classList.add('panel-hidden');
                profileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }
});
