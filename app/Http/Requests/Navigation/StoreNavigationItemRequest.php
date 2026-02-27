<?php

namespace App\Http\Requests\Navigation;

use Illuminate\Foundation\Http\FormRequest;

class StoreNavigationItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'menu' => 'required|string|exists:menus,key',
            'title' => 'required|array',
            'title.uz' => 'required|string|max:255',
            'title.en' => 'nullable|string|max:255',
            'title.ru' => 'nullable|string|max:255',
            'description' => 'nullable|array',
            'description.uz' => 'nullable|string',
            'description.en' => 'nullable|string',
            'description.ru' => 'nullable|string',
            'slug' => 'nullable|string|max:255',
            'url' => 'nullable|string|max:2048',
            'is_active' => 'boolean',
            'parent_id' => 'nullable|exists:navigation_items,id',
        ];
    }
}
