Add-Type -AssemblyName System.Drawing

$files = @('icon.png', 'adaptive-icon.png', 'splash.png')
$assetsPath = 'd:\Zenran\zenran-mobile\assets'

foreach ($file in $files) {
    $path = Join-Path $assetsPath $file
    if (Test-Path $path) {
        Write-Host "Converting $file..."
        $img = [System.Drawing.Image]::FromFile($path)
        $tempPath = $path + '.tmp'
        $img.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
        $img.Dispose()
        Start-Sleep -Milliseconds 200
        Remove-Item $path -Force
        Rename-Item $tempPath $path
        Write-Host "Converted $file to PNG format"
    }
}
