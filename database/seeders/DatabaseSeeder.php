<?php

namespace Database\Seeders;

use App\Models\Destination;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat beberapa user contoh untuk ulasan (dan akun default)
        $users = [
            'Siti Rahma' => User::firstOrCreate(
                ['email' => 'siti@acehexplorer.test'],
                ['name' => 'Siti Rahma', 'password' => Hash::make('password')]
            ),
            'Ahmad Fauzi' => User::firstOrCreate(
                ['email' => 'ahmad@acehexplorer.test'],
                ['name' => 'Ahmad Fauzi', 'password' => Hash::make('password')]
            ),
            'Nadia Putri' => User::firstOrCreate(
                ['email' => 'nadia@acehexplorer.test'],
                ['name' => 'Nadia Putri', 'password' => Hash::make('password')]
            ),
            'Rizky Pratama' => User::firstOrCreate(
                ['email' => 'rizky@acehexplorer.test'],
                ['name' => 'Rizky Pratama', 'password' => Hash::make('password')]
            ),
            'Sarah Wijaya' => User::firstOrCreate(
                ['email' => 'sarah@acehexplorer.test'],
                ['name' => 'Sarah Wijaya', 'password' => Hash::make('password')]
            ),
            'Rina Lestari' => User::firstOrCreate(
                ['email' => 'rina@acehexplorer.test'],
                ['name' => 'Rina Lestari', 'password' => Hash::make('password')]
            ),
        ];

        // 2. Data 4 Destinasi + Ulasan awal
        $data = [
            [
                'nama' => 'Masjid Raya Baiturrahman',
                'kategori' => 'Religi',
                'wilayah' => 'Banda Aceh',
                'lat' => 5.5535,
                'lng' => 95.3175,
                'alamat' => 'Jl. Moh. Jam No.1, Kp. Baru, Kec. Baiturrahman, Kota Banda Aceh, Aceh',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Masjid bersejarah dan ikon kebanggaan masyarakat Aceh yang memadukan arsitektur megah dengan kubah hitam khasnya.',
                'gambar' => 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80',
                'ulasan' => [
                    ['nama' => 'Siti Rahma', 'rating' => 5, 'komentar' => 'Suasana sangat tenang dan arsitekturnya luar biasa megah, wajib dikunjungi saat di Banda Aceh.'],
                    ['nama' => 'Ahmad Fauzi', 'rating' => 5, 'komentar' => 'Area pelataran bersih dan nyaman untuk beribadah maupun berfoto di sore hari.'],
                    ['nama' => 'Nadia Putri', 'rating' => 4, 'komentar' => 'Sangat bersejarah dan mudah diakses dari pusat kota.'],
                ],
            ],
            [
                'nama' => 'Museum Tsunami Aceh',
                'kategori' => 'Sejarah',
                'wilayah' => 'Banda Aceh',
                'lat' => 5.5476,
                'lng' => 95.3121,
                'alamat' => 'Jl. Sultan Iskandar Muda No.3, Sukaramai, Kec. Baiturrahman, Kota Banda Aceh',
                'jam_buka' => '09:00:00',
                'jam_tutup' => '16:00:00',
                'deskripsi' => 'Museum edukasi dan monumen simbolis untuk mengenang peristiwa tsunami Aceh 2004 sekaligus pusat pembelajaran mitigasi bencana.',
                'gambar' => 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=600&q=80',
                'ulasan' => [
                    ['nama' => 'Rizky Pratama', 'rating' => 5, 'komentar' => 'Sangat edukatif dan menyentuh hati. Desain bangunannya luar biasa.'],
                ],
            ],
            [
                'nama' => 'Pantai Ulee Lheue',
                'kategori' => 'Pantai',
                'wilayah' => 'Banda Aceh',
                'lat' => 5.5624,
                'lng' => 95.2846,
                'alamat' => 'Kec. Meuraxa, Kota Banda Aceh, Aceh',
                'jam_buka' => '06:00:00',
                'jam_tutup' => '20:00:00',
                'deskripsi' => 'Destinasi pantai populer untuk menikmati pemandangan matahari terbenam serta dermaga penyeberangan menuju Pulau Weh.',
                'gambar' => 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
                'ulasan' => [
                    ['nama' => 'Sarah Wijaya', 'rating' => 5, 'komentar' => 'Sunset di sini indah sekali, banyak jajanan lokal di pinggir pantai.'],
                ],
            ],
            [
                'nama' => 'Pantai Lampuuk',
                'kategori' => 'Pantai',
                'wilayah' => 'Aceh Besar',
                'lat' => 5.4903,
                'lng' => 95.2361,
                'alamat' => 'Kec. Lhoknga, Kabupaten Aceh Besar, Aceh',
                'jam_buka' => '07:00:00',
                'jam_tutup' => '18:00:00',
                'deskripsi' => 'Pantai berpasir putih dengan ombak tenang dan pemandangan tebing hijau yang menjadi primadona wisata Aceh Besar.',
                'gambar' => 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
                'ulasan' => [
                    ['nama' => 'Rina Lestari', 'rating' => 5, 'komentar' => 'Airnya jernih dan pasirnya bersih sekali.'],
                ],
            ],
        ];

        foreach ($data as $item) {
            $ulasanList = $item['ulasan'];
            unset($item['ulasan']);

            $destination = Destination::firstOrCreate(
                ['nama' => $item['nama']],
                $item
            );

            foreach ($ulasanList as $ulasan) {
                Review::firstOrCreate(
                    [
                        'destination_id' => $destination->id,
                        'user_id' => $users[$ulasan['nama']]->id,
                    ],
                    [
                        'rating' => $ulasan['rating'],
                        'komentar' => $ulasan['komentar'],
                    ]
                );
            }
        }
    }
}
