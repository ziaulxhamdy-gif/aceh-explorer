<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MapController;
use App\Http\Controllers\AdminController;

Route::get('/', function () {
    return view('home');
})->name('home');

Route::get('/peta', [MapController::class, 'index'])->name('peta');

Route::view('/login', 'auth.login')->name('login');
Route::view('/register', 'auth.register')->name('register');

// Placeholder sementara agar blade route('login.post') & route('register.post') tidak error
Route::post('/login', function () {
    return redirect('/peta');
})->name('login.post');

Route::post('/register', function () {
    return redirect('/peta');
})->name('register.post');

// Route CRUD Admin Dashboard
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'index'])->name('dashboard');
    Route::post('/destinations', [AdminController::class, 'store'])->name('destinations.store');
    Route::put('/destinations/{destination}', [AdminController::class, 'update'])->name('destinations.update');
    Route::delete('/destinations/{destination}', [AdminController::class, 'destroy'])->name('destinations.destroy');
});
