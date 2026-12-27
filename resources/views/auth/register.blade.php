<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daftar — Aceh Explorer</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com?plugins=forms"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        "card": "#111e17",
                        "input-bg": "#0b1610",
                        "on-surface": "#d7e6da",
                        "on-surface-variant": "#c1c8c2",
                        "outline": "#8b928c",
                        "outline-variant": "#424843",
                        "secondary": "#e9c349",
                        "secondary-fixed": "#ffe088",
                        "on-secondary": "#3c2f00"
                    },
                    fontFamily: {
                        "sans": ["Plus Jakarta Sans", "sans-serif"]
                    }
                }
            }
        }
    </script>
</head>
<body class="bg-white text-on-surface font-sans antialiased min-h-screen flex items-center justify-center p-4 sm:p-6">

    <!-- Kartu Gelap di Atas Background Putih -->
    <div class="w-full max-w-[420px] bg-card border border-secondary/20 rounded-2xl p-8 sm:p-9 shadow-[0_20px_50px_rgba(17,30,23,0.18)]">
        <!-- Header (Rata Kiri & Bold) -->
        <div class="text-left space-y-1.5 mb-6">
            <h1 class="text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                Buat Akun
            </h1>
            <p class="text-xs sm:text-[13px] text-on-surface-variant">
                Daftar untuk mulai memberi rating dan ulasan wisata.
            </p>
        </div>

        @if ($errors->any())
            <div class="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-400/30 text-xs text-red-200">
                {{ $errors->first() }}
            </div>
        @endif

        <form action="{{ route('register.post') }}" method="POST" class="space-y-3.5">
            @csrf

            <!-- Nama Lengkap -->
            <div class="space-y-1">
                <label for="name" class="block text-xs font-semibold text-on-surface-variant">Nama Lengkap</label>
                <input id="name" name="name" type="text" value="{{ old('name') }}" autocomplete="name" required
                       placeholder="Masukkan nama lengkap"
                       class="w-full px-4 py-2.5 rounded-xl bg-input-bg border border-outline-variant/70 text-on-surface placeholder-outline text-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/40 transition-colors">
            </div>

            <!-- Alamat Email -->
            <div class="space-y-1">
                <label for="email" class="block text-xs font-semibold text-on-surface-variant">Alamat Email</label>
                <input id="email" name="email" type="email" value="{{ old('email') }}" autocomplete="email" required
                       placeholder="nama@email.com"
                       class="w-full px-4 py-2.5 rounded-xl bg-input-bg border border-outline-variant/70 text-on-surface placeholder-outline text-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/40 transition-colors">
            </div>

            <!-- Password -->
            <div class="space-y-1">
                <label for="password" class="block text-xs font-semibold text-on-surface-variant">Password</label>
                <div class="relative">
                    <input id="password" name="password" type="password" autocomplete="new-password" required
                           placeholder="Minimal 8 karakter"
                           class="w-full pl-4 pr-12 py-2.5 rounded-xl bg-input-bg border border-outline-variant/70 text-on-surface placeholder-outline text-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/40 transition-colors">
                    <button type="button" id="togglePassword" aria-label="Lihat atau sembunyikan password"
                            class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-on-surface-variant hover:text-secondary transition-colors">
                        <span class="material-symbols-outlined text-[20px]" id="eyeIcon">visibility</span>
                    </button>
                </div>
            </div>

            <!-- Konfirmasi Password -->
            <div class="space-y-1">
                <label for="password_confirmation" class="block text-xs font-semibold text-on-surface-variant">Konfirmasi Password</label>
                <input id="password_confirmation" name="password_confirmation" type="password" autocomplete="new-password" required
                       placeholder="Ulangi password"
                       class="w-full px-4 py-2.5 rounded-xl bg-input-bg border border-outline-variant/70 text-on-surface placeholder-outline text-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/40 transition-colors">
            </div>

            <!-- Tombol Daftar Full Width -->
            <button type="submit"
                    class="w-full py-3 rounded-xl bg-secondary text-on-secondary text-sm font-semibold hover:bg-secondary-fixed active:scale-[0.99] transition-all mt-2">
                Daftar Sekarang
            </button>
        </form>

        <!-- Tautan Masuk -->
        <p class="text-center text-xs text-on-surface-variant mt-6">
            Sudah memiliki akun?
            <a href="{{ url('/login') }}" class="text-secondary hover:text-secondary-fixed font-bold ml-1 transition-colors">
                Masuk di sini
            </a>
        </p>
    </div>

<script>
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');

    togglePassword.addEventListener('click', () => {
        const isPassword = passwordInput.getAttribute('type') === 'password';
        passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
        eyeIcon.textContent = isPassword ? 'visibility_off' : 'visibility';
    });
</script>
</body>
</html>
