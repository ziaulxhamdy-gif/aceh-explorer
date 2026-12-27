@extends('layouts.app')

@section('content')
<!-- BEGIN: HeroSection -->
<section class="hero-section" data-purpose="hero-section">
    <div class="position-absolute top-0 start-0 end-0 bottom-0" style="z-index: 0;">
        <img alt="Pesisir Banda Aceh dan Aceh Besar"
             class="hero-bg-img"
             src="https://lh3.googleusercontent.com/aida-public/AB6AXuCexNC67WWMPtW6VmUkZtzyvaWxC0shtORLT4Wn3emFGCfrCkUTFNMTKs4tND88RjYEUVJbNet-iN_qGwwr0CDAQ5Es8pfyUDW5Lk9kfj7iyunsVDW6cgYVpUw6NzGdtpoYNUhKows0tn0oFtFuUy8yJW37d7y51RKDTqr7aLZrlhq7RduvCmVO1QP3HbhhtFPi2NCH-bi0vt5CBuAQjQjiv23Zblx19eemuXe5-xM">
        <div class="hero-gradient-t"></div>
        <div class="hero-gradient-r"></div>
    </div>

    <div class="container position-relative w-100 d-flex flex-column align-items-start" style="z-index: 1; max-width: 80rem;">
        <h1 class="hero-headline text-cream mb-4">
            Jelajahi Keindahan Banda Aceh &amp; Aceh Besar
        </h1>
        <p class="text-sand-90 fw-light mb-5" style="max-width: 36rem; font-size: 1.125rem; line-height: 1.65;">
            Temukan pesona Pantai Lampuuk dan Ulee Lheue, keagungan Masjid Raya Baiturrahman, hingga jejak sejarah Museum Tsunami.
        </p>
        <a href="{{ url('/peta') }}" class="btn-hero-cta">
            <span>Mulai Petualangan</span>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M14 5l7 7m0 0l-7 7m7-7H3" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
            </svg>
        </a>
    </div>
</section>
<!-- END: HeroSection -->

<!-- BEGIN: Curated Destination Categories -->
<section class="section-py bg-sand-soft" id="kategori">
    <div class="container" style="max-width: 80rem;">
        <div class="d-flex flex-column flex-md-row align-items-md-end justify-content-between mb-5 gap-3">
            <div>
                <span class="section-label">Eksplorasi Tak Terbatas</span>
                <h2 class="section-heading">Kategori Destinasi Unggulan</h2>
            </div>
            <p class="text-forest-muted small fw-light mb-0" style="max-width: 28rem;">
                Pilih kategori sesuai minat perjalanan Anda. Biarkan sistem AI kami menyaring spot terbaik di Banda Aceh dan Aceh Besar.
            </p>
        </div>

        <div class="row g-4">
            <!-- Category 1: Pantai -->
            <div class="col-12 col-sm-6 col-lg-3">
                <a class="category-card" href="{{ url('/peta?kategori=Pantai') }}">
                    <img alt="Wisata Pantai Banda Aceh dan Aceh Besar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWkyw_hAGz4WGkvh5-0DLEP35bWd7O5qN_TOjtAkD1S58ZVuQ7hv8Nm7pDbhUb9nUkL-SL4Kgc6GzPdo9u2MjonDDpzooNJkIrPOVsT8rQyKhhUtVAGOEkCx-nCH2i_9pzXUyiSxwkuD5o22lOlfzf4KZf1kp4WISAQeez5voof7xPyoYEzxT0gO1lNsWuXt3Ow2olCKY4d-6kQF27NHduqPeQ2tkHxBxbVQtgbHU">
                    <div class="category-overlay"></div>
                    <div class="category-content">
                        <span class="category-tag">Pesisir</span>
                        <h3 class="category-title">Pantai</h3>
                        <p class="category-desc">Pantai Ulee Lheue, Lampuuk, dan pesona senja di pesisir Aceh Besar.</p>
                    </div>
                </a>
            </div>

            <!-- Category 2: Alam -->
            <div class="col-12 col-sm-6 col-lg-3">
                <a class="category-card" href="{{ url('/peta?kategori=Alam') }}">
                    <img alt="Wisata Alam Aceh Besar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAPJcHbcLEYqukhp7Ygx-VdXBrzRrIUwGJSrE1oqvx5JWMFZfSOe7MepKUDsanNvIPKZ1DmqgY6NxQjNH6UIFIwfiaQ5YEnvETJjcvFG4CmNAEdMgNpg8bAbf38GHurCOfOb1pZKCS4caP8XaE9AtSdiZk2QcgF72sTU1Ffi2MeYepmjpbO6AjDmh6NMD4BKkddNAv6CqKQjVaNigjJb2exYCFNLG9JU9J4OHLyOR8">
                    <div class="category-overlay"></div>
                    <div class="category-content">
                        <span class="category-tag">Panorama</span>
                        <h3 class="category-title">Alam</h3>
                        <p class="category-desc">Perbukitan hijau, udara sejuk, dan keindahan alam asri di Aceh Besar.</p>
                    </div>
                </a>
            </div>

            <!-- Category 3: Religi -->
            <div class="col-12 col-sm-6 col-lg-3">
                <a class="category-card" href="{{ url('/peta?kategori=Religi') }}">
                    <img alt="Wisata Religi Banda Aceh" src="https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80">
                    <div class="category-overlay"></div>
                    <div class="category-content">
                        <span class="category-tag">Ikonik</span>
                        <h3 class="category-title">Religi</h3>
                        <p class="category-desc">Keagungan Masjid Raya Baiturrahman dan wisata religi di Banda Aceh.</p>
                    </div>
                </a>
            </div>

            <!-- Category 4: Sejarah -->
            <div class="col-12 col-sm-6 col-lg-3">
                <a class="category-card" href="{{ url('/peta?kategori=Sejarah') }}">
                    <img alt="Wisata Sejarah Banda Aceh" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDt1fnJ1_N-J8R59nGxd4Bqk7DfTPNmYHW3RYj01C97r3uDUnw6h6FOP_HUkPRQbm6sTlbNXqNbxonuOpeWIhWvLUSxvv2IdUgqHIiSeLdI1pbK3odo0e2iXYl8efRgSVyMp4sVXGBf-szl1E5f9BDNzWFmwUtS5whWhy92jFgy2s3enMslj1_FR_5IvvJ_5NAVPWvHX4VTdaQOAswzBEe0M2UemZ9rnrWuyJNROWo">
                    <div class="category-overlay"></div>
                    <div class="category-content">
                        <span class="category-tag">Warisan</span>
                        <h3 class="category-title">Sejarah</h3>
                        <p class="category-desc">Museum Tsunami, Museum Aceh, &amp; peninggalan kesultanan di pusat kota.</p>
                    </div>
                </a>
            </div>
        </div>
    </div>
</section>
<!-- END: Curated Destination Categories -->

<!-- BEGIN: Traveler Stories & Reviews Section -->
<section class="section-py bg-cream" id="cerita">
    <div class="container" style="max-width: 80rem;">
        <div class="text-center mx-auto mb-5" style="max-width: 42rem;">
            <span class="section-label">Testimoni Pengguna</span>
            <h2 class="section-heading mb-3">Cerita Traveler &amp; Review</h2>
            <p class="text-forest-muted fw-light mb-0">
                Pengalaman nyata wisatawan yang mengeksplorasi Banda Aceh dan Aceh Besar dengan bantuan AI Explorer.
            </p>
        </div>

        <div class="row g-4">
            <!-- Testimonial 1 -->
            <div class="col-12 col-md-4">
                <div class="glass-card h-100 d-flex flex-column justify-content-between">
                    <div>
                        <div class="text-gold small mb-3">★★★★★</div>
                        <p class="text-forest-900 small fw-light fst-italic mb-4" style="line-height: 1.7;">
                            "Rute ke Pantai Lampuuk dan Lhoknga yang disarankan AI sangat akurat! Jadwalnya pas dari pagi sampai menikmati senja di pesisir Aceh Besar."
                        </p>
                    </div>
                    <div class="d-flex align-items-center gap-3 pt-3" style="border-top: 1px solid var(--sand);">
                        <div class="avatar-circle">R</div>
                        <div>
                            <div class="small fw-bold text-forest-900">Rizky Pratama</div>
                            <div class="text-forest-sub" style="font-size: 0.75rem;">Traveler dari Jakarta</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Testimonial 2 -->
            <div class="col-12 col-md-4">
                <div class="glass-card h-100 d-flex flex-column justify-content-between">
                    <div>
                        <div class="text-gold small mb-3">★★★★★</div>
                        <p class="text-forest-900 small fw-light fst-italic mb-4" style="line-height: 1.7;">
                            "Fitur AI-nya membantu banget menyusun tur satu hari keliling Masjid Raya Baiturrahman, Museum Tsunami, sampai sunset di Ulee Lheue tanpa ribet."
                        </p>
                    </div>
                    <div class="d-flex align-items-center gap-3 pt-3" style="border-top: 1px solid var(--sand);">
                        <div class="avatar-circle">S</div>
                        <div>
                            <div class="small fw-bold text-forest-900">Sarah Wijaya</div>
                            <div class="text-forest-sub" style="font-size: 0.75rem;">Solo Traveler</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Testimonial 3 -->
            <div class="col-12 col-md-4">
                <div class="glass-card h-100 d-flex flex-column justify-content-between">
                    <div>
                        <div class="text-gold small mb-3">★★★★★</div>
                        <p class="text-forest-900 small fw-light fst-italic mb-4" style="line-height: 1.7;">
                            "Sangat membantu keluarga kami menyusun liburan edukasi sejarah di Banda Aceh. Jadwalnya fleksibel dan ramah anak. Sangat direkomendasikan!"
                        </p>
                    </div>
                    <div class="d-flex align-items-center gap-3 pt-3" style="border-top: 1px solid var(--sand);">
                        <div class="avatar-circle">D</div>
                        <div>
                            <div class="small fw-bold text-forest-900">Dedi &amp; Keluarga</div>
                            <div class="text-forest-sub" style="font-size: 0.75rem;">Wisatawan Keluarga</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
<!-- END: Traveler Stories & Reviews Section -->
@endsection
