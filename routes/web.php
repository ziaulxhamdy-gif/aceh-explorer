<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('home');
})->name('home');

Route::get('/peta', function () {
    return view('peta');
})->name('peta');

Route::view('/login', 'auth.login')->name('login');
Route::view('/register', 'auth.register')->name('register');

// Placeholder sementara agar blade route('login.post') & route('register.post') tidak error
Route::post('/login', function () {
    return redirect('/peta');
})->name('login.post');

Route::post('/register', function () {
    return redirect('/peta');
})->name('register.post');

Route::get('/admin', function () {
    return view('admin.dashboard');
});
