<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MapController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AssistantController;

Route::get('/', function () {
    return view('home');
})->name('home');

Route::get('/peta', [MapController::class, 'index'])->name('peta');

// Route Autentikasi (Login, Register, Logout)
Route::get('/login', [AuthController::class, 'showLogin'])->name('login')->middleware('guest');
Route::post('/login', [AuthController::class, 'login'])->name('login.post')->middleware('guest');
Route::get('/register', [AuthController::class, 'showRegister'])->name('register')->middleware('guest');
Route::post('/register', [AuthController::class, 'register'])->name('register.post')->middleware('guest');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout')->middleware('auth');

// Route CRUD Admin Dashboard (hanya untuk yang sudah login)
Route::prefix('admin')->name('admin.')->middleware('auth')->group(function () {
    Route::get('/', [AdminController::class, 'index'])->name('dashboard');
    Route::post('/destinations', [AdminController::class, 'store'])->name('destinations.store');
    Route::put('/destinations/{destination}', [AdminController::class, 'update'])->name('destinations.update');
    Route::delete('/destinations/{destination}', [AdminController::class, 'destroy'])->name('destinations.destroy');
});

// Route Simpan Rating & Ulasan (hanya untuk yang sudah login)
Route::post('/destinations/{destination}/reviews', [MapController::class, 'storeReview'])
    ->name('reviews.store')
    ->middleware('auth');

// Route Upload / Ganti Foto Profil (hanya untuk yang sudah login)
Route::post('/profile/avatar', [AuthController::class, 'updateAvatar'])
    ->name('profile.avatar')
    ->middleware('auth');

// Route AI Assistant (Gemini API)
Route::post('/assistant/chat', [AssistantController::class, 'chat'])
    ->name('assistant.chat');
