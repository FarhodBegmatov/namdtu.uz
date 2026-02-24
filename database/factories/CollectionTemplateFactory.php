<?php

namespace Database\Factories;

use App\Models\CollectionTemplate;
use Illuminate\Database\Eloquent\Factories\Factory;

class CollectionTemplateFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = CollectionTemplate::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->words(3, true),
            'slug' => $this->faker->slug,
            'description' => $this->faker->sentence,
            'uuid' => $this->faker->uuid,
            'is_singleton' => $this->faker->boolean,
        ];
    }
}
