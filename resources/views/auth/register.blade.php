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
                        "forest": "#132219",
                        "forest-soft": "#1b3024",
                        "olive": "#4A5D4E",
                        "gold": "#D4AF37",
                        "gold-dark": "#B59227",
                        "cream": "#F9F8F6",
                        "sand": "#EFECE6"
                    },
                    fontFamily: {
                        "sans": ["Plus Jakarta Sans", "sans-serif"]
                    }
                }
            }
        }
    </script>
</head>
<body class="bg-sand text-forest font-sans antialiased min-h-screen flex items-center justify-center p-4 sm:p-6">

    <!-- Kartu Putih di Atas Background Sand Hangat -->
    <div class="w-full max-w-[420px] bg-white border border-forest/10 rounded-3xl p-8 sm:p-9 shadow-[0_24px_60px_rgba(19,34,25,0.10)]">
        <!-- Header -->
        <div class="mb-6">
            <h1 class="font-sans text-[28px] leading-tight font-bold tracking-tight text-forest">
                Buat Akun
            </h1>
            <p class="text-[13px] text-forest-soft/65 mt-1.5">
                Daftar untuk mulai berbagi rating dan ulasan destinasi wisata di Aceh.
            </p>
        </div>

        @if ($errors->any())
            <div class="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {{ $errors->first() }}
            </div>
        @endif

        <form action="{{ route('register.post') }}" method="POST" class="space-y-3.5">
            @csrf

            <!-- Nama Lengkap -->
            <div class="space-y-1">
                <label for="name" class="block text-xs font-semibold text-forest">Nama Lengkap</label>
                <input id="name" name="name" type="text" value="{{ old('name') }}" autocomplete="name" required
                       placeholder="Masukkan nama lengkap"
                       class="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/15 text-forest placeholder-forest-soft/40 text-sm focus:bg-white focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all">
            </div>

            <!-- Alamat Email -->
            <div class="space-y-1">
                <label for="email" class="block text-xs font-semibold text-forest">Alamat Email</label>
                <input id="email" name="email" type="email" value="{{ old('email') }}" autocomplete="email" required
                       placeholder="nama@email.com"
                       class="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/15 text-forest placeholder-forest-soft/40 text-sm focus:bg-white focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all">
            </div>

            <!-- Password -->
            <div class="space-y-1">
                <label for="password" class="block text-xs font-semibold text-forest">Password</label>
                <div class="relative">
                    <input id="password" name="password" type="password" autocomplete="new-password" required
                           placeholder="Minimal 8 karakter"
                           class="w-full pl-4 pr-12 py-2.5 rounded-xl bg-cream border border-forest/15 text-forest placeholder-forest-soft/40 text-sm focus:bg-white focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all">
                    <button type="button" id="togglePassword" aria-label="Lihat atau sembunyikan password"
                            class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-olive hover:text-forest transition-colors">
                        <span class="material-symbols-outlined text-[20px]" id="eyeIcon">visibility</span>
                    </button>
                </div>
            </div>

            <!-- Konfirmasi Password -->
            <div class="space-y-1">
                <label for="password_confirmation" class="block text-xs font-semibold text-forest">Konfirmasi Password</label>
                <input id="password_confirmation" name="password_confirmation" type="password" autocomplete="new-password" required
                       placeholder="Ulangi password"
                       class="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/15 text-forest placeholder-forest-soft/40 text-sm focus:bg-white focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all">
            </div>

            <!-- Tombol Daftar Full Width -->
            <button type="submit"
                    class="w-full py-3 rounded-full bg-forest text-cream text-sm font-semibold shadow-[0_6px_18px_rgba(19,34,25,0.16)] hover:bg-gold hover:text-forest active:scale-[0.99] transition-all mt-2">
                Daftar Sekarang
            </button>
        </form>

        <!-- Tautan Masuk -->
        <p class="text-center text-xs text-forest-soft/65 mt-6">
            Sudah memiliki akun?
            <a href="{{ route('login') }}" class="text-forest hover:text-gold-dark font-bold ml-1 underline decoration-gold/60 underline-offset-4 transition-colors">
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
