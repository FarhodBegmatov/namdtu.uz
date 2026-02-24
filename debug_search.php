<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\ContentFieldValue;

echo "--- Detailed Title Field Inspection ---\n";
$fvs = ContentFieldValue::whereHas('field', function ($q) {
    $q->where('name', 'title');
})->limit(10)->get();

if ($fvs->isEmpty()) {
    echo "No 'title' field values found.\n";
}

foreach ($fvs as $fv) {
    echo "ID: {$fv->id} | Collection ID: {$fv->collection_id} | Entry ID: {$fv->content_entry_id}\n";
    echo "  text_value: " . (is_null($fv->text_value) ? 'NULL' : "'{$fv->text_value}'") . "\n";
    echo "  json_value: " . (is_null($fv->json_value) ? 'NULL' : json_encode($fv->json_value, JSON_UNESCAPED_UNICODE)) . "\n";
    echo "  field_type: {$fv->field_type}\n";
    echo "------------------\n";
}
