<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class FieldResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'type'        => $this->type,
            'label'       => $this->label,
            'name'        => $this->name,
            'description' => $this->description,
            'placeholder' => $this->placeholder,
            'options'     => $this->options,
            'validations' => $this->validations,
        ];
    }
}
