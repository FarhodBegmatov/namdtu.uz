<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\{Project, Collection, Field};

class NewsAndCategoriesSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Get or create the default project
        $project = Project::firstOrCreate(
            ['name' => 'Default Project'],
            ['description' => 'Default project']
        );

        // 2. Create "Categories" Collection
        $categories = Collection::firstOrCreate(
            ['project_id' => $project->id, 'slug' => 'categories'],
            [
                'name' => 'Categories',
                'order' => 1,
                'uuid' => Str::uuid(),
            ]
        );

        // Fields for Categories
        if ($categories->wasRecentlyCreated) {
            $this->createField($categories, 'text', 'Name', 'name');
            $this->createField($categories, 'text', 'Slug', 'slug');
        }

        // 3. Create "News" Collection
        $news = Collection::firstOrCreate(
            ['project_id' => $project->id, 'slug' => 'news'],
            [
                'name' => 'News',
                'order' => 2,
                'uuid' => Str::uuid(),
            ]
        );

        // Fields for News
        if ($news->wasRecentlyCreated) {
            $this->createField($news, 'text', 'Title', 'title');
            $this->createField($news, 'text', 'Body', 'body');

            // Add Image field
            $this->createField($news, 'media', 'Image', 'image', [
                'multiple' => false,
                'accept' => 'image/*',
            ]);

            // RELATION: News have many Categories
            Field::create([
                'project_id' => $project->id,
                'collection_id' => $news->id,
                'type' => 'relation',
                'label' => 'Categories',
                'name' => 'categories',
                'order' => 3,
                'uuid' => Str::uuid(),
                'options' => [
                    'relation' => [
                        'collection' => $categories->id,
                        'type' => 2, // 2 = Many-to-Many / Multiple
                    ],
                ],
                'validations' => [
                    'required' => [
                        'status' => false,
                        'message' => 'The Categories field is required.',
                    ],
                    'unique' => [
                        'status' => false,
                        'message' => 'The Categories has already been taken.',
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

        $this->command->info('News and Categories collections seeded successfully.');
    }

    private function createField(Collection $collection, string $type, string $label, string $name, array $options = []): Field
    {
        return Field::create([
            'project_id' => $collection->project_id,
            'collection_id' => $collection->id,
            'type' => $type,
            'label' => $label,
            'name' => $name,
            'order' => 1,
            'uuid' => Str::uuid(),
            'options' => $options,
            'validations' => [
                'required' => [
                    'status' => false,
                    'message' => "The {$label} field is required.",
                ],
                'unique' => [
                    'status' => false,
                    'message' => "The {$label} has already been taken.",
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
