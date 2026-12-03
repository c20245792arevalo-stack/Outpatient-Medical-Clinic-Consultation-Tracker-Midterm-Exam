<?php

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        using: function () {
            Route::middleware('web')->group(base_path('routes/clean-web.php'));
            Route::get('/up', fn () => response()->json(['status' => 'ok']));
        },
        commands: __DIR__.'/../routes/console.php',
        health: null,
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Added by EnvKit so shared (public) URLs keep the https scheme and
        // public host. Trusts loopback only (the tunnel/Octane proxy); remove to opt out.
        //$middleware->trustProxies(at: ['127.0.0.1', '::1', '::ffff:127.0.0.1']);
        $middleware->trustProxies(at: ['*']);
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
