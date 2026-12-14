<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

/**
 * Saves uploads straight into public/uploads (shared hosting cannot create the
 * storage symlink) and downsizes them so a phone photo never weighs 5 MB on the site.
 */
class ImageStore
{
    public const MAX_WIDTH = 1600;

    public static function store(UploadedFile $file, string $folder): string
    {
        $dir = public_path('uploads/'.$folder);
        File::ensureDirectoryExists($dir);

        $name = Str::uuid()->toString().'.jpg';
        $target = $dir.'/'.$name;

        if (! self::resize($file->getRealPath(), $target)) {
            $name = Str::uuid()->toString().'.'.$file->extension();
            $file->move($dir, $name);
        }

        return $folder.'/'.$name;
    }

    public static function delete(string $path): void
    {
        if (! Str::startsWith($path, ['http://', 'https://'])) {
            File::delete(public_path('uploads/'.$path));
        }
    }

    private static function resize(string $source, string $target): bool
    {
        if (! function_exists('imagecreatefromstring')) {
            return false;
        }

        $image = @imagecreatefromstring((string) file_get_contents($source));
        if (! $image) {
            return false;
        }

        $width = imagesx($image);
        if ($width > self::MAX_WIDTH) {
            $scaled = imagescale($image, self::MAX_WIDTH);
            imagedestroy($image);
            $image = $scaled;
        }

        $ok = imagejpeg($image, $target, 82);
        imagedestroy($image);

        return $ok;
    }
}
