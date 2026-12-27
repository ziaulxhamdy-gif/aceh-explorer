<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Aceh Explorer - AI-Assisted Tourism Destination Mapping')</title>

    <!-- Google Fonts: Playfair Display & Plus Jakarta Sans -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">

    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Custom CSS -->
    <link rel="stylesheet" href="{{ asset('css/custom.css') }}">

    @stack('styles')
</head>
<body>

    <!-- BEGIN: MainHeader -->
    <header class="site-header" data-purpose="site-header">
        <div class="site-header-inner">
            <a href="{{ url('/') }}" class="brand-title">Aceh Explorer</a>

            <div class="d-flex align-items-center gap-3">
                <a href="{{ url('/login') }}" class="btn-masuk">Masuk</a>
            </div>
        </div>
    </header>
    <!-- END: MainHeader -->

    <main>
        @yield('content')
    </main>

    <!-- BEGIN: Footer -->
    <footer class="site-footer" data-purpose="site-footer">
        <div class="container px-4" style="max-width: 80rem;">
            <div class="site-footer-bar d-flex flex-column flex-sm-row align-items-center justify-content-between pt-3">
                <p class="mb-0">© 2027 Aceh Explorer</p>
                <div class="d-flex align-items-center gap-4 mt-3 mt-sm-0">
                    <a href="#">Kebijakan Privasi</a>
                    <a href="#">Tentang</a>
                    <a href="#">Hubungi Kami</a>
                </div>
            </div>
        </div>
    </footer>
    <!-- END: Footer -->

    <!-- Bootstrap 5 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    @stack('scripts')
</body>
</html>
