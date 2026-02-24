<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\ContentFieldValue;
use App\Models\Field;

echo "--- Field Names ---\n";
print_r(Field::pluck('name')->unique()->toArray());

echo "\n--- JSON Samples ---\n";
$samples = ContentFieldValue::whereNotNull('json_value')->limit(10)->get();
foreach ($samples as $sample) {
    echo "ID: {$sample->id}, Field ID: {$sample->field_id}, Value: " . json_encode($sample->json_value) . "\n";
}

echo "\n--- Text Samples ---\n";
$samples = ContentFieldValue::whereNotNull('text_value')->limit(10)->get();
foreach ($samples as $sample) {
    echo "ID: {$sample->id}, Field ID: {$sample->field_id}, Value: {$sample->text_value}\n";
}
