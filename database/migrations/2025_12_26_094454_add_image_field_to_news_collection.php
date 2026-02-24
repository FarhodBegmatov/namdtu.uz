<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Str;
use App\Models\{Collection, Field};

return new class extends Migration {
    public function up(): void
    {
        $news = Collection::where('slug', 'news')->first();

        if ($news && !$news->fields()->where('name', 'image')->exists()) {
            Field::create([
                'project_id' => $news->project_id,
                'collection_id' => $news->id,
                'type' => 'media',
                'label' => 'Image',
                'name' => 'image',
                'order' => 2,
                'uuid' => Str::uuid(),
                'options' => [
                        'multiple' => false,
                        'accept' => 'image/*',
                    ],
                'validations' => [
                    'required' => [
                        'status' => false,
                        'message' => 'The Image field is required.',
                    ],
                    'unique' => [
                        'status' => false,
                        'message' => 'The Image has already been taken.',
                    ],
                    'charcount' => [
                        'status' => false,
                        'type' => 'Between',
                        'min' => null,
                        'max' => null,
                        'message' => null,
                    ],
                ],
            ]);
        }
    }

    public function down(): void
    {
        $news = Collection::where('slug', 'news')->first();

        if ($news) {
            $news->fields()->where('name', 'image')->delete();
        }
    }
};
