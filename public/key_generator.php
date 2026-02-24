<?php

/**
 * This script is designed to be run from the public_html directory
 * to finalize the ElmapiCMS Key Generation on servers without SSH access.
 */

echo "<h1>ElmapiCMS Key Generator</h1>";

// Define the path to the main application directory
$appPath = __DIR__ . '/../Elmapi3';

// --- Check for vendor directory ---
if (!is_dir($appPath . '/vendor')) {
    die("<p style='color:red;'><strong>Error:</strong> The 'vendor' directory is missing. Please make sure you have the vendor folder inside Elmapi3. You can find vendor.zip file in the main zip file you downloaded from CodeCanyon. Extract the vendor.zip file inside Elmapi3 folder.</p>");
}

// --- Bootstrap the full Laravel Application ---
require_once $appPath . '/vendor/autoload.php';
$app = require_once $appPath . '/bootstrap/app.php';

// Handle a dummy request to fully boot the application and its services
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$request = Illuminate\Http\Request::capture();
$kernel->handle($request);

// --- Step 1: Generate Application Key ---
echo "<h2>Step 1: Generating Application Key...</h2>";

// Now that the app is fully booted, we can safely use the config() helper
if (empty(config('app.key'))) {
    try {
        // Use the Artisan facade to call the command
        Illuminate\Support\Facades\Artisan::call('key:generate', ['--force' => true]);
        echo "<p style='color:green;'>Application key generated successfully.</p>";
    } catch (\Exception $e) {
        echo "<p style='color:red;'><strong>Error:</strong> Could not generate application key. Details: " . $e->getMessage() . "</p>";
    }
} else {
    echo "<p style='color:blue;'>Application key already exists. Skipped.</p>";
}

echo "<hr>";
echo "<h1>Key Generation Complete!</h1>";
echo "<p style='color:red; font-weight:bold;'>For security reasons, you must delete this `key_generator.php` file from your server now.</p>";

// Terminate the application lifecycle
$kernel->terminate($request, new Illuminate\Http\Response); 