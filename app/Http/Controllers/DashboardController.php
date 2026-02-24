<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Project;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Display the dashboard.
     */
    public function index()
    {
        return Inertia::render('dashboard', [
            'projects' => Project::when(!auth()->user()->can('access_all_projects'), function ($q) {
                $user = auth()->user();
                return $q->whereIn('id', $user->projects()->pluck('projects.id'));
            })->latest()->get(),
        ]);
    }
}
