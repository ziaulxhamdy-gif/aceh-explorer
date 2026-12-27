document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Contoh Sementara (Nanti diganti data dari Database)
    let destinasiList = [
        {
            id: 1,
            nama: 'Masjid Raya Baiturrahman',
            kategori: 'Religi',
            wilayah: 'Banda Aceh',
            lat: 5.5535,
            lng: 95.3175,
            alamat: 'Jl. Moh. Jam No.1, Kp. Baru, Kec. Baiturrahman, Kota Banda Aceh',
            jam: '08.00 - 17.00 WIB',
            deskripsi: 'Masjid bersejarah dan ikon kebanggaan masyarakat Aceh.',
            gambar: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 2,
            nama: 'Museum Tsunami Aceh',
            kategori: 'Sejarah',
            wilayah: 'Banda Aceh',
            lat: 5.5476,
            lng: 95.3121,
            alamat: 'Jl. Sultan Iskandar Muda No.3, Kota Banda Aceh',
            jam: '09.00 - 16.00 WIB',
            deskripsi: 'Museum edukasi dan monumen simbolis peristiwa tsunami Aceh 2004.',
            gambar: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 3,
            nama: 'Pantai Ulee Lheue',
            kategori: 'Pantai',
            wilayah: 'Banda Aceh',
            lat: 5.5624,
            lng: 95.2846,
            alamat: 'Kec. Meuraxa, Kota Banda Aceh',
            jam: '06.00 - 20.00 WIB',
            deskripsi: 'Destinasi pantai populer untuk menikmati matahari terbenam.',
            gambar: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80'
        },
        {
            id: 4,
            nama: 'Pantai Lampuuk',
            kategori: 'Pantai',
            wilayah: 'Aceh Besar',
            lat: 5.4903,
            lng: 95.2361,
            alamat: 'Kec. Lhoknga, Kabupaten Aceh Besar',
            jam: '07.00 - 18.00 WIB',
            deskripsi: 'Pantai berpasir putih dengan ombak tenang dan tebing hijau.',
            gambar: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80'
        }
    ];

    let ulasanList = [
        { id: 1, destId: 1, nama: 'Siti Rahma', rating: 5, komentar: 'Suasana sangat tenang, bersih, dan megah.' },
        { id: 2, destId: 1, nama: 'Ahmad Fauzi', rating: 4, komentar: 'Indah sekali di sore hari, hanya saja area parkir cukup ramai.' },
        { id: 3, destId: 2, nama: 'Rizky Pratama', rating: 5, komentar: 'Sangat edukatif dan menyentuh hati.' },
        { id: 4, destId: 3, nama: 'Sarah Wijaya', rating: 4, komentar: 'Sunset di sini indah sekali dan angin lautnya sejuk.' }
    ];

    let activeRegionFilter = 'Semua';
    let searchQuery = '';

    const reviewsModal = new bootstrap.Modal(document.getElementById('reviewsModal'));

    // Helper Custom Select (Kategori & Wilayah)
    function initCustomSelect(wrapId, hiddenInputId) {
        const wrap = document.getElementById(wrapId);
        const hiddenInput = document.getElementById(hiddenInputId);
        const trigger = wrap.querySelector('.custom-select-trigger');
        const textEl = wrap.querySelector('.custom-select-text');
        const options = wrap.querySelectorAll('.custom-select-option');

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.custom-select-wrap.open, .custom-time-wrap.open').forEach((w) => {
                if (w !== wrap) w.classList.remove('open');
            });
            wrap.classList.toggle('open');
        });

        options.forEach((opt) => {
            opt.addEventListener('click', () => {
                const val = opt.dataset.value;
                hiddenInput.value = val;
                textEl.textContent = val;
                options.forEach((o) => o.classList.toggle('active', o === opt));
                wrap.classList.remove('open');
            });
        });
    }

    function setCustomSelectValue(wrapId, hiddenInputId, value) {
        const wrap = document.getElementById(wrapId);
        const hiddenInput = document.getElementById(hiddenInputId);
        const textEl = wrap.querySelector('.custom-select-text');
        const options = wrap.querySelectorAll('.custom-select-option');

        hiddenInput.value = value;
        textEl.textContent = value;
        options.forEach((o) => o.classList.toggle('active', o.dataset.value === value));
    }

    initCustomSelect('select-kategori', 'dest-kategori');
    initCustomSelect('select-wilayah', 'dest-wilayah');

    // Helper Custom Time Picker (Jam 00-23, Menit 00/15/30/45)
    function initCustomTimePicker(wrapId, hiddenInputId) {
        const wrap = document.getElementById(wrapId);
        const hiddenInput = document.getElementById(hiddenInputId);
        const trigger = wrap.querySelector('.custom-time-trigger');
        const textEl = wrap.querySelector('.custom-time-text');
        const hourCol = wrap.querySelector('.time-col-hour');
        const minCol = wrap.querySelector('.time-col-min');

        let selHour = (hiddenInput.value || '08:00').split(':')[0];
        let selMin = (hiddenInput.value || '08:00').split(':')[1];

        function updateValue() {
            const val = `${selHour}:${selMin}`;
            hiddenInput.value = val;
            textEl.textContent = val;
            hourCol.querySelectorAll('.time-col-option').forEach((b) => b.classList.toggle('active', b.dataset.val === selHour));
            minCol.querySelectorAll('.time-col-option').forEach((b) => b.classList.toggle('active', b.dataset.val === selMin));
        }

        // Generate Jam 00 - 23
        for (let h = 0; h < 24; h++) {
            const hh = String(h).padStart(2, '0');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'time-col-option';
            btn.dataset.val = hh;
            btn.textContent = hh;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                selHour = hh;
                updateValue();
            });
            hourCol.appendChild(btn);
        }

        // Generate Menit 00, 15, 30, 45
        ['00', '15', '30', '45'].forEach((mm) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'time-col-option';
            btn.dataset.val = mm;
            btn.textContent = mm;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                selMin = mm;
                updateValue();
                wrap.classList.remove('open');
            });
            minCol.appendChild(btn);
        });

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.custom-select-wrap.open, .custom-time-wrap.open').forEach((w) => {
                if (w !== wrap) w.classList.remove('open');
            });
            wrap.classList.toggle('open');
        });

        updateValue();

        return function setTime(newVal) {
            const parts = (newVal || '08:00').split(':');
            selHour = parts[0] || '08';
            selMin = parts[1] || '00';
            updateValue();
        };
    }

    const setJamBuka = initCustomTimePicker('time-picker-buka', 'dest-jam-buka');
    const setJamTutup = initCustomTimePicker('time-picker-tutup', 'dest-jam-tutup');

    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-select-wrap.open, .custom-time-wrap.open').forEach((w) => w.classList.remove('open'));
    });

    // Helper Parsing Jam ("08.00 - 17.00 WIB" -> ["08:00", "17:00"])
    function parseJamRange(jamStr) {
        const matches = jamStr ? jamStr.match(/\d{2}[:.]\d{2}/g) : null;
        if (matches && matches.length >= 2) {
            return [matches[0].replace('.', ':'), matches[1].replace('.', ':')];
        }
        return ['08:00', '17:00'];
    }

    function formatJamRange(buka, tutup) {
        return `${buka.replace(':', '.')} - ${tutup.replace(':', '.')} WIB`;
    }

    // Helper Bintang (Penuh = ★, Kosong = ☆)
    function renderStarsHTML(rating) {
        let html = '<span class="review-stars">';
        for (let i = 1; i <= 5; i++) {
            html += i <= rating ? '<span class="star-filled">★</span>' : '<span class="star-empty">☆</span>';
        }
        html += '</span>';
        return html;
    }

    // Reverse Geocoding Otomatis dari Koordinat Peta (OpenStreetMap Nominatim)
    async function fetchAddressFromCoords(lat, lng) {
        const alamatInput = document.getElementById('dest-alamat');
        pinStatusText.textContent = 'Mencari alamat dari titik peta...';
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`
            );
            const data = await res.json();
            if (data && data.display_name) {
                alamatInput.value = data.display_name;
                pinStatusText.textContent = 'Alamat otomatis diperbarui dari peta';
            } else {
                pinStatusText.textContent = 'Alamat tidak ditemukan, silakan ketik manual';
            }
        } catch (err) {
            pinStatusText.textContent = 'Gagal memuat alamat otomatis, silakan ketik manual';
        }
    }

    // Navigasi Sidebar
    const navButtons = document.querySelectorAll('.nav-item-btn');
    const sections = document.querySelectorAll('.admin-section');

    function switchSection(targetId) {
        navButtons.forEach((b) => b.classList.toggle('active', b.dataset.section === targetId));
        sections.forEach((sec) => sec.classList.toggle('d-none', sec.id !== targetId));
    }

    navButtons.forEach((btn) => {
        btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });

    document.getElementById('btn-see-all-dest').addEventListener('click', () => {
        switchSection('section-destinasi');
    });

    // Pop-up Daftar Ulasan per Destinasi
    function renderReviewsModal(destId) {
        const listEl = document.getElementById('reviews-modal-list');
        const filteredReviews = ulasanList.filter((u) => u.destId === destId);

        if (!filteredReviews.length) {
            listEl.innerHTML = `<div class="text-center py-4 small text-cream-muted">Belum ada ulasan untuk destinasi ini.</div>`;
            return;
        }

        listEl.innerHTML = '';
        filteredReviews.forEach((u) => {
            const row = document.createElement('div');
            row.className = 'review-popup-item';
            row.innerHTML = `
                <div class="flex-grow-1">
                    <div class="review-popup-header">
                        <span class="review-user-name">${u.nama}</span>
                        ${renderStarsHTML(u.rating)}
                    </div>
                    <p class="review-comment-text">${u.komentar}</p>
                </div>
                <button type="button" class="btn-action-delete" data-del-review="${u.id}">Hapus</button>
            `;
            row.querySelector('[data-del-review]').addEventListener('click', () => {
                if (confirm('Hapus ulasan ini?')) {
                    ulasanList = ulasanList.filter((item) => item.id !== u.id);
                    renderReviewsModal(destId);
                    updateStats();
                }
            });
            listEl.appendChild(row);
        });
    }

    function openReviewsModal(destId) {
        renderReviewsModal(destId);
        reviewsModal.show();
    }

    // Update Statistik Ringkasan
    function updateStats() {
        document.getElementById('stat-total-dest').textContent = destinasiList.length;
        document.getElementById('stat-total-reviews').textContent = ulasanList.length;

        const avgEl = document.getElementById('stat-avg-rating');
        if (ulasanList.length > 0) {
            const totalScore = ulasanList.reduce((sum, u) => sum + u.rating, 0);
            avgEl.textContent = `${(totalScore / ulasanList.length).toFixed(1)} ★`;
        } else {
            avgEl.textContent = '0.0 ★';
        }
    }

    // Render List Destinasi
    function renderDestinationList() {
        const container = document.getElementById('dest-list-container');
        container.innerHTML = '';

        const filtered = destinasiList.filter((d) => {
            const matchRegion = activeRegionFilter === 'Semua' || d.wilayah === activeRegionFilter;
            const q = searchQuery.toLowerCase().trim();
            const matchSearch = !q ||
                d.nama.toLowerCase().includes(q) ||
                d.kategori.toLowerCase().includes(q) ||
                d.wilayah.toLowerCase().includes(q);
            return matchRegion && matchSearch;
        });

        if (!filtered.length) {
            container.innerHTML = `<div class="text-center py-4 small text-cream-muted">Tidak ada destinasi yang sesuai.</div>`;
            return;
        }

        filtered.forEach((d) => {
            const item = document.createElement('div');
            item.className = 'dest-list-item';
            item.innerHTML = `
                <img src="${d.gambar}" alt="${d.nama}" class="dest-list-thumb">
                <div class="dest-list-info">
                    <div class="dest-list-name mb-0">${d.nama}</div>
                </div>
                <button type="button" class="btn-view-reviews">Lihat Ulasan</button>
            `;
            item.addEventListener('click', () => openEditModal(d));
            item.querySelector('.btn-view-reviews').addEventListener('click', (e) => {
                e.stopPropagation();
                openReviewsModal(d.id);
            });
            container.appendChild(item);
        });
    }

    function renderAll() {
        updateStats();
        const recentTbody = document.getElementById('recent-dest-tbody');
        recentTbody.innerHTML = '';

        destinasiList.slice(0, 5).forEach((d) => {
            recentTbody.innerHTML += `
                <tr>
                    <td class="fw-semibold text-white">${d.nama}</td>
                    <td><span class="badge-gold">${d.kategori}</span></td>
                    <td><span class="badge-region">${d.wilayah}</span></td>
                    <td>${d.jam}</td>
                </tr>
            `;
        });

        renderDestinationList();
    }

    // Filter Wilayah & Search Event
    document.querySelectorAll('#region-filter-group .filter-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('#region-filter-group .filter-pill').forEach((p) => p.classList.remove('active'));
            pill.classList.add('active');
            activeRegionFilter = pill.dataset.region;
            renderDestinationList();
        });
    });

    document.getElementById('dest-search-input').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderDestinationList();
    });

    // Modal Tambah / Edit Destinasi & Mini-Map Picker
    const modalEl = document.getElementById('destinationModal');
    const destModal = new bootstrap.Modal(modalEl);
    const destForm = document.getElementById('destination-form');
    const btnDeleteInModal = document.getElementById('btn-delete-in-modal');

    const destIdInput = document.getElementById('dest-id');
    const destLatInput = document.getElementById('dest-lat');
    const destLngInput = document.getElementById('dest-lng');
    const pinStatusText = document.getElementById('pin-status-text');

    const imageUploadBox = document.getElementById('image-upload-box');
    const imageInput = document.getElementById('dest-image-input');
    const imagePreview = document.getElementById('dest-image-preview');
    const imagePlaceholder = document.getElementById('image-upload-placeholder');

    let pickerMap = null;
    let pickerMarker = null;
    let uploadedImageData = '';

    const redIcon = new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    function initOrUpdatePickerMap(lat, lng) {
        if (!pickerMap) {
            pickerMap = L.map('admin-picker-map').setView([lat, lng], 13);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(pickerMap);

            pickerMarker = L.marker([lat, lng], { icon: redIcon, draggable: true }).addTo(pickerMap);

            pickerMarker.on('dragend', () => {
                const pos = pickerMarker.getLatLng();
                destLatInput.value = pos.lat.toFixed(6);
                destLngInput.value = pos.lng.toFixed(6);
                fetchAddressFromCoords(pos.lat, pos.lng);
            });

            pickerMap.on('click', (e) => {
                const { lat: cLat, lng: cLng } = e.latlng;
                pickerMarker.setLatLng([cLat, cLng]);
                destLatInput.value = cLat.toFixed(6);
                destLngInput.value = cLng.toFixed(6);
                fetchAddressFromCoords(cLat, cLng);
            });
        } else {
            pickerMap.setView([lat, lng], 13);
            pickerMarker.setLatLng([lat, lng]);
        }

        destLatInput.value = lat;
        destLngInput.value = lng;
    }

    modalEl.addEventListener('shown.bs.modal', () => {
        const lat = parseFloat(destLatInput.value) || 5.5535;
        const lng = parseFloat(destLngInput.value) || 95.3175;
        initOrUpdatePickerMap(lat, lng);
        setTimeout(() => pickerMap.invalidateSize(), 150);
    });

    imageUploadBox.addEventListener('click', () => imageInput.click());
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            uploadedImageData = ev.target.result;
            imagePreview.src = uploadedImageData;
            imagePreview.classList.remove('d-none');
            imagePlaceholder.classList.add('d-none');
        };
        reader.readAsDataURL(file);
    });

    function openAddModal() {
        document.getElementById('modal-dest-title').textContent = 'Tambah Destinasi';
        destForm.reset();
        destIdInput.value = '';
        destLatInput.value = '5.5535';
        destLngInput.value = '95.3175';
        setCustomSelectValue('select-kategori', 'dest-kategori', 'Pantai');
        setCustomSelectValue('select-wilayah', 'dest-wilayah', 'Banda Aceh');
        setJamBuka('08:00');
        setJamTutup('17:00');
        pinStatusText.textContent = 'Klik peta atau geser pin merah untuk mengisi alamat otomatis';
        uploadedImageData = '';
        imagePreview.classList.add('d-none');
        imagePlaceholder.classList.remove('d-none');
        btnDeleteInModal.classList.add('d-none');
        destModal.show();
    }

    function openEditModal(dest) {
        document.getElementById('modal-dest-title').textContent = 'Edit Destinasi';
        destIdInput.value = dest.id;
        document.getElementById('dest-nama').value = dest.nama;
        setCustomSelectValue('select-kategori', 'dest-kategori', dest.kategori);
        setCustomSelectValue('select-wilayah', 'dest-wilayah', dest.wilayah);
        document.getElementById('dest-alamat').value = dest.alamat;
        const [buka, tutup] = parseJamRange(dest.jam);
        setJamBuka(buka);
        setJamTutup(tutup);
        document.getElementById('dest-deskripsi').value = dest.deskripsi;
        destLatInput.value = dest.lat;
        destLngInput.value = dest.lng;
        pinStatusText.textContent = 'Geser pin atau klik peta untuk memperbarui alamat otomatis';

        uploadedImageData = dest.gambar;
        imagePreview.src = dest.gambar;
        imagePreview.classList.remove('d-none');
        imagePlaceholder.classList.add('d-none');
        btnDeleteInModal.classList.remove('d-none');
        destModal.show();
    }

    document.getElementById('btn-open-add-modal').addEventListener('click', openAddModal);
    document.getElementById('btn-quick-add').addEventListener('click', openAddModal);

    btnDeleteInModal.addEventListener('click', () => {
        const idVal = parseInt(destIdInput.value, 10);
        if (!idVal) return;
        if (confirm('Hapus destinasi ini?')) {
            destinasiList = destinasiList.filter((d) => d.id !== idVal);
            ulasanList = ulasanList.filter((u) => u.destId !== idVal);
            destModal.hide();
            renderAll();
        }
    });

    destForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = destIdInput.value;
        const buka = document.getElementById('dest-jam-buka').value || '08:00';
        const tutup = document.getElementById('dest-jam-tutup').value || '17:00';
        const payload = {
            id: idVal ? parseInt(idVal, 10) : Date.now(),
            nama: document.getElementById('dest-nama').value.trim(),
            kategori: document.getElementById('dest-kategori').value,
            wilayah: document.getElementById('dest-wilayah').value,
            alamat: document.getElementById('dest-alamat').value.trim(),
            jam: formatJamRange(buka, tutup),
            deskripsi: document.getElementById('dest-deskripsi').value.trim(),
            lat: parseFloat(destLatInput.value),
            lng: parseFloat(destLngInput.value),
            gambar: uploadedImageData || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80'
        };

        if (idVal) {
            const idx = destinasiList.findIndex((d) => d.id === payload.id);
            if (idx !== -1) destinasiList[idx] = payload;
        } else {
            destinasiList.unshift(payload);
        }

        destModal.hide();
        renderAll();
    });

    renderAll();
});
