<?php

// Laravel helperlariga soxta versiyalar
if (!function_exists('env')) {
    function env($key, $default = null) {
        return $default;
    }
}

if (!function_exists('base_path')) {
    function base_path($path = '') {
        return __DIR__ . ($path ? '/' . $path : '');
    }
}

if (!function_exists('storage_path')) {
    function storage_path($path = '') {
        return __DIR__ . '/storage' . ($path ? '/' . $path : '');
    }
}

if (!function_exists('config_path')) {
    function config_path($path = '') {
        return __DIR__ . '/config' . ($path ? '/' . $path : '');
    }
}

if (!function_exists('database_path')) {
    function database_path($path = '') {
        return __DIR__ . '/database' . ($path ? '/' . $path : '');
    }
}

if (!function_exists('resource_path')) {
    function resource_path($path = '') {
        return __DIR__ . '/resources' . ($path ? '/' . $path : '');
    }
}

if (!function_exists('public_path')) {
    function public_path($path = '') {
        return __DIR__ . '/public' . ($path ? '/' . $path : '');
    }
}

if (!function_exists('app_path')) {
    function app_path($path = '') {
        return __DIR__ . '/app' . ($path ? '/' . $path : '');
    }
}

// Illuminate\Support\Str uchun oddiy shim
if (!class_exists('Illuminate\\Support\\Str')) {
    class SimpleStrShim
    {
        public static function slug($title, $separator = '-')
        {
            $title = preg_replace('~[^\pL\d]+~u', $separator, $title);
            $title = iconv('UTF-8', 'ASCII//TRANSLIT', $title);
            $title = preg_replace('~[^-\w]+~', '', $title);
            $title = trim($title, $separator);
            $title = preg_replace('~-+~', $separator, $title);
            $title = strtolower($title);
            return $title ?: 'laravel';
        }
    }

    class_alias(SimpleStrShim::class, 'Illuminate\\Support\\Str');
}

function scanDirRecursive($dir)
{
    foreach (scandir($dir) as $f) {
        if ($f[0] === '.') continue;
        $p = $dir . '/' . $f;
        if (is_dir($p)) {
            scanDirRecursive($p);
        } elseif (substr($f, -4) === '.php') {
            echo $p . ' => ';
            try {
                $c = include $p;
                echo gettype($c) . PHP_EOL;
            } catch (Throwable $e) {
                echo 'error: ' . $e->getMessage() . PHP_EOL;
            }
        }
    }
}

scanDirRecursive(__DIR__ . '/config');
