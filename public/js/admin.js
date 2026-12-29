document.addEventListener('DOMContentLoaded', () => {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    // Helper cek status jam khusus
    function is24Hours(buka, tutup) {
        return (buka === '00:00' && tutup === '23:59');
    }

    function isUnknownHours(buka, tutup) {
        return (buka === '00:00' && tutup === '00:00');
    }

    // Helper normalisasi data dari MySQL (AdminController) agar cocok dengan format UI
    function normalizeDestination(d) {
        const buka = (d.jam_buka || '08:00').slice(0, 5);
        const tutup = (d.jam_tutup || '17:00').slice(0, 5);
        let jamLabel;
        if (is24Hours(buka, tutup)) {
            jamLabel = 'Buka 24 Jam';
        } else if (isUnknownHours(buka, tutup)) {
            jamLabel = 'Tidak Diketahui';
        } else {
            jamLabel = d.jam || `${buka.replace(':', '.')} - ${tutup.replace(':', '.')} WIB`;
        }

        return {
            id: d.id,
            nama: d.nama,
            kategori: d.kategori,
            wilayah: d.wilayah,
            lat: parseFloat(d.lat),
            lng: parseFloat(d.lng),
            alamat: d.alamat,
            jam_buka: buka,
            jam_tutup: tutup,
            jam: jamLabel,
            deskripsi: d.deskripsi,
            gambar: d.gambar || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
            reviews_count: d.reviews_count ?? (Array.isArray(d.reviews) ? d.reviews.length : 0),
            reviews: Array.isArray(d.reviews) ? d.reviews : []
        };
    }

    // 1. Ambil Data Destinasi dari Database MySQL
    let destinasiList = (window.initialDestinations || []).map(normalizeDestination);

    // Kumpulkan semua ulasan jika relasi reviews ikut dikirim
    let ulasanList = [];
    destinasiList.forEach((d) => {
        if (Array.isArray(d.reviews)) {
            d.reviews.forEach((r) => {
                ulasanList.push({
                    id: r.id,
                    destId: d.id,
                    nama: r.user?.name || r.nama || 'Anonim',
                    rating: parseInt(r.rating, 10) || 0,
                    komentar: r.komentar
                });
            });
        }
    });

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

    // Toggle Checkbox Buka 24 Jam & Tidak Diketahui (saling eksklusif)
    const checkbox24Jam = document.getElementById('dest-buka-24jam');
    const checkboxUnknown = document.getElementById('dest-jam-unknown');
    const timeRangeWrap = document.getElementById('time-range-wrap');

    function syncTimeModeState() {
        const disabled = checkbox24Jam.checked || checkboxUnknown.checked;
        timeRangeWrap.classList.toggle('disabled', disabled);
        if (disabled) {
            document.querySelectorAll('.custom-time-wrap.open').forEach((w) => w.classList.remove('open'));
        }
    }

    checkbox24Jam.addEventListener('change', () => {
        if (checkbox24Jam.checked) checkboxUnknown.checked = false;
        syncTimeModeState();
    });

    checkboxUnknown.addEventListener('change', () => {
        if (checkboxUnknown.checked) checkbox24Jam.checked = false;
        syncTimeModeState();
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-select-wrap.open, .custom-time-wrap.open').forEach((w) => w.classList.remove('open'));
    });

    function parseJamRange(jamStr) {
        const matches = jamStr ? jamStr.match(/\d{2}[:.]\d{2}/g) : null;
        if (matches && matches.length >= 2) {
            return [matches[0].replace('.', ':'), matches[1].replace('.', ':')];
        }
        return ['08:00', '17:00'];
    }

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

        const totalReviews = ulasanList.length ||
            destinasiList.reduce((sum, d) => sum + (d.reviews_count || 0), 0);
        document.getElementById('stat-total-reviews').textContent = totalReviews;

        const avgEl = document.getElementById('stat-avg-rating');
        if (ulasanList.length > 0) {
            const totalScore = ulasanList.reduce((sum, u) => sum + u.rating, 0);
            avgEl.textContent = `${(totalScore / ulasanList.length).toFixed(1)} ★`;
        } else {
            avgEl.textContent = '0.0 ★';
        }
    }

    // Helper membuat elemen item destinasi (dipakai di Dashboard & Kelola Destinasi)
    function createDestinationListItem(d) {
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
        return item;
    }

    // Render List Destinasi di halaman Kelola Destinasi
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
            container.appendChild(createDestinationListItem(d));
        });
    }

    function renderAll() {
        updateStats();

        // Render 5 Destinasi Terbaru di Dashboard (format sama seperti Kelola Destinasi)
        const recentContainer = document.getElementById('recent-dest-container');
        recentContainer.innerHTML = '';

        if (!destinasiList.length) {
            recentContainer.innerHTML = `<div class="text-center py-4 small text-cream-muted">Belum ada destinasi.</div>`;
        } else {
            destinasiList.slice(0, 5).forEach((d) => {
                recentContainer.appendChild(createDestinationListItem(d));
            });
        }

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
    const cropHint = document.getElementById('crop-hint');
    const btnChangeImage = document.getElementById('btn-change-image');

    let pickerMap = null;
    let pickerMarker = null;
    let cropper = null;
    let hasImageToCrop = false;

    const redIcon = new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    function destroyCropper() {
        if (cropper) {
            cropper.destroy();
            cropper = null;
        }
        imageUploadBox.classList.remove('has-cropper');
        cropHint.classList.add('d-none');
    }

    function initCropper() {
        destroyCropper();
        if (!imagePreview.getAttribute('src')) return;

        imageUploadBox.classList.add('has-cropper');
        cropHint.classList.remove('d-none');

        cropper = new Cropper(imagePreview, {
            viewMode: 3,
            dragMode: 'move',
            autoCropArea: 1,
            cropBoxMovable: false,
            cropBoxResizable: false,
            guides: false,
            center: false,
            highlight: false,
            background: false,
            toggleDragModeOnDblclick: false,
        });
    }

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

        if (hasImageToCrop && imagePreview.getAttribute('src')) {
            initCropper();
        }
    });

    modalEl.addEventListener('hidden.bs.modal', () => {
        destroyCropper();
        hasImageToCrop = false;
    });

    imageUploadBox.addEventListener('click', () => {
        if (!hasImageToCrop) imageInput.click();
    });

    btnChangeImage.addEventListener('click', () => imageInput.click());

    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        destroyCropper();
        const reader = new FileReader();
        reader.onload = (ev) => {
            imagePreview.src = ev.target.result;
            imagePreview.classList.remove('d-none');
            imagePlaceholder.classList.add('d-none');
            btnChangeImage.classList.remove('d-none');
            hasImageToCrop = true;
            initCropper();
        };
        reader.readAsDataURL(file);
    });

    function openAddModal() {
        document.getElementById('modal-dest-title').textContent = 'Tambah Destinasi';
        destForm.reset();
        destroyCropper();
        hasImageToCrop = false;
        imageInput.value = '';
        destIdInput.value = '';
        destLatInput.value = '5.5535';
        destLngInput.value = '95.3175';
        setCustomSelectValue('select-kategori', 'dest-kategori', 'Pantai');
        setCustomSelectValue('select-wilayah', 'dest-wilayah', 'Banda Aceh');
        checkbox24Jam.checked = false;
        checkboxUnknown.checked = false;
        syncTimeModeState();
        setJamBuka('08:00');
        setJamTutup('17:00');
        pinStatusText.textContent = 'Klik peta atau geser pin merah untuk mengisi alamat otomatis';
        imagePreview.removeAttribute('src');
        imagePreview.classList.add('d-none');
        imagePlaceholder.classList.remove('d-none');
        btnChangeImage.classList.add('d-none');
        btnDeleteInModal.classList.add('d-none');
        destModal.show();
    }

    function openEditModal(dest) {
        document.getElementById('modal-dest-title').textContent = 'Edit Destinasi';
        destroyCropper();
        imageInput.value = '';
        destIdInput.value = dest.id;
        document.getElementById('dest-nama').value = dest.nama;
        setCustomSelectValue('select-kategori', 'dest-kategori', dest.kategori);
        setCustomSelectValue('select-wilayah', 'dest-wilayah', dest.wilayah);
        document.getElementById('dest-alamat').value = dest.alamat;

        const [buka, tutup] = parseJamRange(dest.jam);
        const jamBukaVal = dest.jam_buka || buka;
        const jamTutupVal = dest.jam_tutup || tutup;
        checkbox24Jam.checked = is24Hours(jamBukaVal, jamTutupVal);
        checkboxUnknown.checked = isUnknownHours(jamBukaVal, jamTutupVal);
        syncTimeModeState();
        const isSpecial = checkbox24Jam.checked || checkboxUnknown.checked;
        setJamBuka(isSpecial ? '08:00' : jamBukaVal);
        setJamTutup(isSpecial ? '17:00' : jamTutupVal);

        document.getElementById('dest-deskripsi').value = dest.deskripsi;
        destLatInput.value = dest.lat;
        destLngInput.value = dest.lng;
        pinStatusText.textContent = 'Geser pin atau klik peta untuk memperbarui alamat otomatis';

        imagePreview.src = dest.gambar;
        imagePreview.classList.remove('d-none');
        imagePlaceholder.classList.add('d-none');
        btnChangeImage.classList.remove('d-none');
        btnDeleteInModal.classList.remove('d-none');
        hasImageToCrop = true;
        destModal.show();
    }

    document.getElementById('btn-open-add-modal').addEventListener('click', openAddModal);
    document.getElementById('btn-quick-add').addEventListener('click', openAddModal);

    // HAPUS Destinasi ke MySQL via AdminController
    btnDeleteInModal.addEventListener('click', async () => {
        const idVal = parseInt(destIdInput.value, 10);
        if (!idVal) return;
        if (!confirm('Hapus destinasi ini dari database?')) return;

        try {
            const res = await fetch(`/admin/destinations/${idVal}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                }
            });

            if (res.ok || res.redirected) {
                window.location.reload();
            } else {
                alert('Gagal menghapus destinasi. Cek log server.');
            }
        } catch (err) {
            alert('Terjadi kesalahan jaringan saat menghapus destinasi.');
        }
    });

    // TAMBAH / EDIT Destinasi ke MySQL via AdminController (dengan hasil Crop Gambar)
    destForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const idVal = destIdInput.value;
        let buka = document.getElementById('dest-jam-buka').value || '08:00';
        let tutup = document.getElementById('dest-jam-tutup').value || '17:00';

        if (checkbox24Jam.checked) {
            buka = '00:00';
            tutup = '23:59';
        } else if (checkboxUnknown.checked) {
            buka = '00:00';
            tutup = '00:00';
        }

        const formData = new FormData();
        formData.append('nama', document.getElementById('dest-nama').value.trim());
        formData.append('kategori', document.getElementById('dest-kategori').value);
        formData.append('wilayah', document.getElementById('dest-wilayah').value);
        formData.append('alamat', document.getElementById('dest-alamat').value.trim());
        formData.append('jam_buka', buka);
        formData.append('jam_tutup', tutup);
        formData.append('deskripsi', document.getElementById('dest-deskripsi').value.trim());
        formData.append('lat', parseFloat(destLatInput.value));
        formData.append('lng', parseFloat(destLngInput.value));

        if (idVal) {
            formData.append('_method', 'PUT');
        }

        const sendRequest = async () => {
            const url = idVal ? `/admin/destinations/${idVal}` : '/admin/destinations';
            try {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': csrfToken,
                        'Accept': 'application/json'
                    },
                    body: formData
                });

                if (res.ok) {
                    window.location.reload();
                } else {
                    const errData = await res.json().catch(() => ({}));
                    alert(errData.message || 'Gagal menyimpan destinasi. Periksa isian form.');
                }
            } catch (err) {
                alert('Terjadi kesalahan jaringan saat menyimpan destinasi.');
            }
        };

        if (cropper) {
            try {
                const canvas = cropper.getCroppedCanvas({
                    width: 800,
                    height: 500,
                    imageSmoothingQuality: 'high'
                });
                if (canvas) {
                    canvas.toBlob((blob) => {
                        if (blob) {
                            formData.append('gambar', blob, 'destinasi.jpg');
                        }
                        sendRequest();
                    }, 'image/jpeg', 0.9);
                    return;
                }
            } catch (err) {
                console.warn('Tidak dapat mengekspor crop gambar eksternal:', err);
            }
        }

        sendRequest();
    });

    renderAll();
});
