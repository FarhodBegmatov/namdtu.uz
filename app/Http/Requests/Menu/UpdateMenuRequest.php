<?php

namespace App\Http\Requests\Menu;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMenuRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|array',
            'name.uz' => 'required|string|max:255',
            'name.en' => 'nullable|string|max:255',
            'name.ru' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ];
    }
}
