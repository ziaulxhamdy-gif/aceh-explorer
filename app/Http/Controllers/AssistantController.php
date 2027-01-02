<?php

namespace App\Http\Controllers;

use App\Models\Destination;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AssistantController extends Controller
{
    public function chat(Request $request)
    {
        $request->validate([
            'message' => 'required|string|max:1000',
            'history' => 'nullable|array',
        ]);

        $apiKey = config('services.gemini.key');

        if (!$apiKey) {
            return response()->json([
                'reply' => 'Maaf, API Key Gemini belum dikonfigurasi di server.',
                'route_ids' => [],
                'active_index' => 0,
            ], 500);
        }

        $destinations = Destination::all();
        $destinationList = $destinations->map(function ($dest) {
            $id = $dest->id;
            $nama = $dest->nama ?? $dest->name ?? 'Tanpa Nama';
            $kategori = $dest->kategori ?? $dest->category ?? '-';
            $wilayah = $dest->wilayah ?? '-';
            $jam = $dest->jam ?? '-';
            $deskripsi = $dest->deskripsi ?? $dest->description ?? '-';

            return "[ID:{$id}] {$nama} | Kategori: {$kategori} | Wilayah: {$wilayah} | Jam: {$jam} | Deskripsi: {$deskripsi}";
        })->implode("\n");

        $systemPrompt = "Kamu adalah Aceh Explorer Assistant, asisten wisata untuk platform Aceh Explorer.\n"
            . "ATURAN BALASAN:\n"
            . "- Jawab SINGKAT, PADAT, RAPI, dan LANGSUNG ke inti. Jangan gunakan markdown bintang (** atau *).\n"
            . "- JANGAN PERNAH menggunakan kata \"itinerary\". Gunakan istilah \"rencana perjalanan\" atau \"rencana wisata\" saja.\n"
            . "- Jika user meminta rencana tur/wisata banyak tempat:\n"
            . "  WAJIB pisahkan setiap poin ke baris baru menggunakan karakter newline (\\n) dengan format persis seperti contoh ini:\n"
            . "  Berikut rencana perjalanan di Banda Aceh:\\n1. 08:00 - Masjid Raya: Penjelasan singkat 1 kalimat.\\n2. 10:00 - Museum Tsunami: Penjelasan singkat 1 kalimat.\\n\\nKabari saya dengan mengetik 'lanjut' atau 'selesai' setelah Anda selesai berwisata di tempat pertama.\n"
            . "- Jika user bilang sudah selesai/lanjut/next ke destinasi berikutnya dari rencana perjalanan sebelumnya: beri tahu singkat destinasi berikutnya, lalu ingatkan lagi untuk mengabari jika sudah selesai di sana (kecuali itu destinasi terakhir).\n"
            . "- Jika user hanya menanyakan/meminta rekomendasi 1 wisata saja: berikan deskripsi singkatnya dan arahkan user untuk menekan tombol Lihat Rute di bawah pesan ini.\n"
            . "- WAJIB kembalikan JSON dengan 3 key:\n"
            . "  1. \"reply\": string jawaban untuk ditampilkan di chat (gunakan \\n untuk baris baru antar poin list).\n"
            . "  2. \"route_ids\": array integer ID destinasi dari database sesuai urutan (1 ID jika hanya 1 wisata, banyak ID jika rencana perjalanan, atau [] jika hanya menyapa).\n"
            . "  3. \"active_index\": integer index destinasi (mulai dari 0) yang sedang dituju user saat ini. Saat rencana perjalanan baru dibuat, selalu isi 0 (destinasi pertama). Saat user bilang sudah selesai/lanjut, naikkan ke 1, 2, dst.\n\n"
            . "DAFTAR DESTINASI DATABASE:\n"
            . ($destinationList ?: "Belum ada data destinasi.") . "\n\n"
            . "Jika pertanyaan di luar topik wisata Aceh, arahkan kembali dengan sopan dan isi route_ids dengan [].";

        $contents = [];
        $history = array_slice($request->input('history', []), -10);

        foreach ($history as $item) {
            $role = ($item['role'] ?? 'user') === 'model' ? 'model' : 'user';
            $text = trim($item['text'] ?? '');
            if ($text !== '') {
                $contents[] = [
                    'role' => $role,
                    'parts' => [['text' => $text]],
                ];
            }
        }

        $contents[] = [
            'role' => 'user',
            'parts' => [['text' => $request->input('message')]],
        ];

        $models = [
            'gemini-3.5-flash-lite',
            'gemini-3.7-flash',
            'gemini-3.5-flash',
            'gemini-3.1-flash-lite',
            'gemini-3.8-flash',
        ];

        foreach ($models as $model) {
            try {
                $response = Http::timeout(15)
                    ->withOptions(['force_ip_resolve' => 'v4'])
                    ->post(
                        "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}",
                        [
                            'system_instruction' => [
                                'parts' => [['text' => $systemPrompt]],
                            ],
                            'contents' => $contents,
                            'generationConfig' => [
                                'maxOutputTokens' => 380,
                                'temperature' => 0.5,
                                'responseMimeType' => 'application/json',
                            ],
                        ]
                    );

                if ($response->successful()) {
                    $rawText = $response->json('candidates.0.content.parts.0.text') ?? '';
                    $parsed = json_decode($rawText, true);

                    if (is_array($parsed) && isset($parsed['reply'])) {
                        $reply = trim($parsed['reply']);

                        // Rapikan jika ada teks '\\n' literal atau nomor list yang masih menyambung sebaris
                        $reply = str_replace('\\n', "\n", $reply);
                        $reply = preg_replace('/\s+(\d+\.\s+(?:Pukul\s+|\d{2}[:.]\d{2}))/i', "\n$1", $reply);

                        // Pastikan kata "itinerary" tidak muncul
                        $reply = preg_replace('/\bitinerary\b/i', 'rencana perjalanan', $reply);

                        return response()->json([
                            'reply' => $reply,
                            'route_ids' => array_values(array_map('intval', $parsed['route_ids'] ?? [])),
                            'active_index' => intval($parsed['active_index'] ?? 0),
                        ]);
                    }

                    return response()->json([
                        'reply' => $rawText ?: 'Maaf, saya belum bisa memberikan jawaban saat ini.',
                        'route_ids' => [],
                        'active_index' => 0,
                    ]);
                }

                $status = $response->status();
                if (!in_array($status, [404, 429, 503])) {
                    break;
                }
            } catch (\Exception $e) {
                // lanjut ke model cadangan
            }
        }

        return response()->json([
            'reply' => 'Maaf, server AI sedang sibuk. Silakan coba beberapa saat lagi.',
            'route_ids' => [],
            'active_index' => 0,
        ], 500);
    }
}
