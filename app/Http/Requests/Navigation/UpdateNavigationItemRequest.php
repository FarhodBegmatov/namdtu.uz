<?php

namespace App\Http\Requests\Navigation;

use Illuminate\Foundation\Http\FormRequest;

class UpdateNavigationItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|array',
            'title.uz' => 'required|string|max:255',
            'title.en' => 'nullable|string|max:255',
            'title.ru' => 'nullable|string|max:255',
            'description' => 'nullable|array',
            'slug' => 'nullable|string|max:255',
            'description.uz' => 'nullable|string',
            'description.en' => 'nullable|string',
            'description.ru' => 'nullable|string',
            'url' => 'nullable|string|max:2048',
            'parent_id' => 'nullable|exists:navigation_items,id',
            'is_active' => 'boolean',
        ];
    }
}
