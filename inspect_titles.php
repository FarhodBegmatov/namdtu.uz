<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\ContentFieldValue;
use App\Models\Field;

$titleFields = Field::where('name', 'title')->get();
echo "Found " . $titleFields->count() . " fields named 'title'.\n";

foreach ($titleFields as $field) {
    echo "Field ID: {$field->id} | Collection ID: {$field->collection_id} | Type: {$field->type}\n";
    $values = ContentFieldValue::where('field_id', $field->id)->limit(3)->get();
    foreach ($values as $v) {
        echo "  Entry ID: {$v->content_entry_id} | Text: '{$v->text_value}' | JSON: " . json_encode($v->json_value, JSON_UNESCAPED_UNICODE) . "\n";
    }
}
