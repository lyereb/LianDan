# Process generated Q-version Chinese Xianxia art assets into game/public/assets
# 1. Copy background image as bg_alchemy_room.jpg
# 2. BFS flood-fill matte solid white background into transparent PNG with soft anti-aliased edge

param(
    [Parameter(Mandatory = $true)]
    [string]$SourceDirectory
)

Add-Type -AssemblyName System.Drawing

$srcDir = (Resolve-Path -LiteralPath $SourceDirectory -ErrorAction Stop).Path
$dstDir = Join-Path $PSScriptRoot '..\public\assets'
New-Item -ItemType Directory -Force -Path $dstDir | Out-Null

function Convert-WhiteBgToTransparentPng {
    param(
        [string]$InputPath,
        [string]$OutputPath,
        [int]$Threshold = 236,
        [int]$SoftEdge = 212,
        [int]$MaxSize = 384
    )

    $orig = [System.Drawing.Bitmap]::FromFile($InputPath)
    $w = $orig.Width
    $h = $orig.Height
    $scale = [Math]::Min(1.0, [double]$MaxSize / [Math]::Max($w, $h))
    $nw = [int][Math]::Round($w * $scale)
    $nh = [int][Math]::Round($h * $scale)

    $bmp = New-Object System.Drawing.Bitmap($nw, $nh, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($orig, 0, 0, $nw, $nh)
    $g.Dispose()
    $orig.Dispose()

    $rect = New-Object System.Drawing.Rectangle(0, 0, $nw, $nh)
    $data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $stride = $data.Stride
    $totalBytes = $stride * $nh
    $pixels = New-Object byte[] $totalBytes
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $pixels, 0, $totalBytes)

    $visited = New-Object bool[] ($nw * $nh)
    $queue = New-Object 'System.Collections.Generic.Queue[int]'

    # Seed all 4 borders
    for ($x = 0; $x -lt $nw; $x++) {
        $idxTop = $x
        $idxBot = ($nh - 1) * $nw + $x
        $visited[$idxTop] = $true; $queue.Enqueue($idxTop)
        if (-not $visited[$idxBot]) { $visited[$idxBot] = $true; $queue.Enqueue($idxBot) }
    }
    for ($y = 1; $y -lt $nh - 1; $y++) {
        $idxL = $y * $nw
        $idxR = $y * $nw + ($nw - 1)
        if (-not $visited[$idxL]) { $visited[$idxL] = $true; $queue.Enqueue($idxL) }
        if (-not $visited[$idxR]) { $visited[$idxR] = $true; $queue.Enqueue($idxR) }
    }

    $dx = @(1, -1, 0, 0)
    $dy = @(0, 0, 1, -1)

    while ($queue.Count -gt 0) {
        $cur = $queue.Dequeue()
        $cx = $cur % $nw
        $cy = [int][Math]::Floor($cur / $nw)
        $off = $cy * $stride + $cx * 4
        $b = $pixels[$off]
        $gr = $pixels[$off + 1]
        $r = $pixels[$off + 2]

        $minC = [Math]::Min($r, [Math]::Min($gr, $b))
        $maxC = [Math]::Max($r, [Math]::Max($gr, $b))
        $sat = $maxC - $minC

        if ($minC -ge $Threshold -and $sat -le 26) {
            # Pure/near white background -> transparent
            $pixels[$off + 3] = 0
            for ($d = 0; $d -lt 4; $d++) {
                $nx = $cx + $dx[$d]
                $ny = $cy + $dy[$d]
                if ($nx -ge 0 -and $nx -lt $nw -and $ny -ge 0 -and $ny -lt $nh) {
                    $ni = $ny * $nw + $nx
                    if (-not $visited[$ni]) {
                        $visited[$ni] = $true
                        $queue.Enqueue($ni)
                    }
                }
            }
        } elseif ($minC -ge $SoftEdge -and $sat -le 36) {
            # Soft anti-aliased fringe
            $ratio = ($Threshold - $minC) / [double]($Threshold - $SoftEdge)
            $alpha = [int][Math]::Max(0, [Math]::Min(255, $ratio * 255))
            $pixels[$off + 3] = [byte]$alpha
        }
    }

    [System.Runtime.InteropServices.Marshal]::Copy($pixels, 0, $data.Scan0, $totalBytes)
    $bmp.UnlockBits($data)
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

# Copy background images
$bgFile = Get-ChildItem -Path $srcDir -Filter 'bg_alchemy_room_*.jpg' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($bgFile) {
    Copy-Item -LiteralPath $bgFile.FullName -Destination (Join-Path $dstDir 'bg_alchemy_room.jpg') -Force
    Write-Output "OK bg_alchemy_room.jpg"
}
$palaceFile = Get-ChildItem -Path $srcDir -Filter 'bg_immortal_palace_*.jpg' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($palaceFile) {
    Copy-Item -LiteralPath $palaceFile.FullName -Destination (Join-Path $dstDir 'bg_immortal_palace.jpg') -Force
    Write-Output "OK bg_immortal_palace.jpg"
}

# Process deluxe lidded cauldron first (overrides cauldron_q.png)
$lidFile = Get-ChildItem -Path $srcDir -Filter 'cauldron_lid_q_*.jpg' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($lidFile) {
    $out = Join-Path $dstDir 'cauldron_q.png'
    Convert-WhiteBgToTransparentPng -InputPath $lidFile.FullName -OutputPath $out -MaxSize 440
    Write-Output ("OK deluxe lidded cauldron_q.png (" + (Get-Item $out).Length + " bytes)")
}

# Process 12 pills
$prefixes = @(
    'pill_origin_1', 'pill_origin_2', 'pill_origin_3',
    'pill_herbal_1', 'pill_herbal_2', 'pill_herbal_3',
    'pill_beast_1', 'pill_beast_2', 'pill_beast_3',
    'pill_exotic_1', 'pill_exotic_2', 'pill_exotic_3'
)

$missing = @()
foreach ($p in $prefixes) {
    $f = Get-ChildItem -Path $srcDir -Filter "${p}_*.jpg" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($f) {
        $out = Join-Path $dstDir "${p}.png"
        Convert-WhiteBgToTransparentPng -InputPath $f.FullName -OutputPath $out -MaxSize $(if ($p -eq 'cauldron_q') { 420 } else { 320 })
        Write-Output "OK ${p}.png"
    } else {
        $missing += $p
        Write-Output "MISSING ${p}"
    }
}
if ($missing.Count -gt 0) {
    Write-Output ("TOTAL MISSING: " + ($missing -join ', '))
}
