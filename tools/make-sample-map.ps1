<#
  Builds maps/sample-hills.glb: a small example 3D map for Drift Rivals, laid out the same way a Blender export is.
    terrain          rolling hills, 150 x 100 m (a Normal size map), centred on the origin
    solid_tree.NNN   low-poly trees around the edge of the map (cars bounce off the trunks)
    solid_rock.NNN   a few rocks in the corners
    track            the circuit: a closed loop of edges the editor turns into track points
    hay_bale.NNN     scenery with no collision (cars drive through it)
  glTF is Y-up: x = east, y = up, z = south (Blender's -Y). One unit is one metre.
  Run:  powershell -ExecutionPolicy Bypass -File tools\make-sample-map.ps1
#>
param([string]$Out = (Join-Path $PSScriptRoot '..\maps\sample-hills.glb'))
$ErrorActionPreference = 'Stop'
$IC = [Globalization.CultureInfo]::InvariantCulture
function F([double]$v) { $v.ToString('0.#####', $IC) }

$ms = New-Object System.IO.MemoryStream
$bw = New-Object System.IO.BinaryWriter($ms)
$views = New-Object System.Collections.ArrayList
$accs = New-Object System.Collections.ArrayList
function Pad4 { while ($ms.Length % 4) { $bw.Write([byte]0) } }
function Add-Floats($arr, [int]$comp, [bool]$minmax) {
  Pad4; $off = $ms.Length
  foreach ($v in $arr) { $bw.Write([single]$v) }
  [void]$views.Add(@{ o = $off; l = $ms.Length - $off; t = 34962 })
  $n = $arr.Count / $comp; $mn = @(); $mx = @()
  if ($minmax) { for ($c = 0; $c -lt $comp; $c++) { $lo = 1e30; $hi = -1e30; for ($i = $c; $i -lt $arr.Count; $i += $comp) { if ($arr[$i] -lt $lo) { $lo = $arr[$i] }; if ($arr[$i] -gt $hi) { $hi = $arr[$i] } }; $mn += $lo; $mx += $hi } }
  [void]$accs.Add(@{ v = $views.Count - 1; ct = 5126; n = $n; type = 'VEC3'; mn = $mn; mx = $mx })
  return $accs.Count - 1
}
function Add-Indices($arr) {
  Pad4; $off = $ms.Length
  foreach ($v in $arr) { $bw.Write([uint32]$v) }
  [void]$views.Add(@{ o = $off; l = $ms.Length - $off; t = 34963 })
  [void]$accs.Add(@{ v = $views.Count - 1; ct = 5125; n = $arr.Count; type = 'SCALAR'; mn = @(); mx = @() })
  return $accs.Count - 1
}

# ---- terrain: gentle hills, the steepest slopes around 15 degrees ----
function Hgt([double]$x, [double]$z) {
  2.2 * [Math]::Sin($x / 14 + 0.6) * [Math]::Cos($z / 17) + 1.4 * [Math]::Sin(($x + $z) / 23) + 0.8 * [Math]::Cos($x / 19 - $z / 11) +
  3.0 * [Math]::Exp(-((($x - 42) * ($x - 42)) + (($z + 18) * ($z + 18))) / 380)
}
$SX = 75; $SZ = 50; $STEP = 2.5; $NX = [int](2 * $SX / $STEP); $NZ = [int](2 * $SZ / $STEP)
$pos = New-Object System.Collections.Generic.List[double]; $nrm = New-Object System.Collections.Generic.List[double]; $idx = New-Object System.Collections.Generic.List[int]
for ($j = 0; $j -le $NZ; $j++) { for ($i = 0; $i -le $NX; $i++) {
  $x = -$SX + $i * $STEP; $z = -$SZ + $j * $STEP; $y = Hgt $x $z
  $dx = ((Hgt ($x + 0.1) $z) - (Hgt ($x - 0.1) $z)) / 0.2; $dz = ((Hgt $x ($z + 0.1)) - (Hgt $x ($z - 0.1))) / 0.2; $l = [Math]::Sqrt($dx * $dx + 1 + $dz * $dz)
  $pos.Add($x); $pos.Add($y); $pos.Add($z); $nrm.Add(-$dx / $l); $nrm.Add(1 / $l); $nrm.Add(-$dz / $l) } }
$W1 = $NX + 1
for ($j = 0; $j -lt $NZ; $j++) { for ($i = 0; $i -lt $NX; $i++) {
  $a = $j * $W1 + $i; $b = ($j + 1) * $W1 + $i; $c = $j * $W1 + $i + 1; $d = ($j + 1) * $W1 + $i + 1
  $idx.Add($a); $idx.Add($b); $idx.Add($c); $idx.Add($c); $idx.Add($b); $idx.Add($d) } }
$tP = Add-Floats $pos 3 $true; $tN = Add-Floats $nrm 3 $false; $tI = Add-Indices $idx

# ---- flat-shaded low-poly pieces: triangles facing away from a centre point ----
function New-Part { @{ p = New-Object System.Collections.Generic.List[double]; n = New-Object System.Collections.Generic.List[double] } }
function Add-Tri($part, $a, $b, $c, $ctr) {
  $ux = $b[0] - $a[0]; $uy = $b[1] - $a[1]; $uz = $b[2] - $a[2]; $vx = $c[0] - $a[0]; $vy = $c[1] - $a[1]; $vz = $c[2] - $a[2]
  $nx = $uy * $vz - $uz * $vy; $ny = $uz * $vx - $ux * $vz; $nz = $ux * $vy - $uy * $vx; $l = [Math]::Sqrt($nx * $nx + $ny * $ny + $nz * $nz); if ($l -lt 1e-9) { return }
  $mx = ($a[0] + $b[0] + $c[0]) / 3 - $ctr[0]; $my = ($a[1] + $b[1] + $c[1]) / 3 - $ctr[1]; $mz = ($a[2] + $b[2] + $c[2]) / 3 - $ctr[2]
  if ($nx * $mx + $ny * $my + $nz * $mz -lt 0) { $t = $b; $b = $c; $c = $t; $nx = -$nx; $ny = -$ny; $nz = -$nz }
  foreach ($q in @($a, $b, $c)) { $part.p.Add($q[0]); $part.p.Add($q[1]); $part.p.Add($q[2]); $part.n.Add($nx / $l); $part.n.Add($ny / $l); $part.n.Add($nz / $l) }
}
function Add-Cone($part, [double]$r0, [double]$y0, [double]$r1, [double]$y1, [int]$sides, [double]$rot) {
  $ctr = @(0, (($y0 + $y1) / 2), 0)
  for ($k = 0; $k -lt $sides; $k++) {
    $a0 = $rot + 2 * [Math]::PI * $k / $sides; $a1 = $rot + 2 * [Math]::PI * ($k + 1) / $sides
    $p0 = @(($r0 * [Math]::Cos($a0)), $y0, ($r0 * [Math]::Sin($a0))); $p1 = @(($r0 * [Math]::Cos($a1)), $y0, ($r0 * [Math]::Sin($a1)))
    $q0 = @(($r1 * [Math]::Cos($a0)), $y1, ($r1 * [Math]::Sin($a0))); $q1 = @(($r1 * [Math]::Cos($a1)), $y1, ($r1 * [Math]::Sin($a1)))
    Add-Tri $part $p0 $p1 $q0 $ctr; if ($r1 -gt 0) { Add-Tri $part $q0 $p1 $q1 $ctr }
    Add-Tri $part @(0, $y0, 0) $p0 $p1 $ctr; if ($r1 -gt 0) { Add-Tri $part @(0, $y1, 0) $q0 $q1 $ctr }
  }
}
$trunk = New-Part; Add-Cone $trunk 0.35 -0.4 0.28 2.2 6 0
$leaf = New-Part; Add-Cone $leaf 2.0 1.6 0 4.8 7 0.2; Add-Cone $leaf 1.5 3.4 0 6.6 7 0.6
$rock = New-Part
$rv = @(@(1, 0.15, 0), @(-0.9, 0.1, 0.2), @(0.1, 0.05, 1), @(-0.2, 0.2, -0.95), @(0.15, 1, 0.1), @(0, -0.4, 0), @(0.6, 0.55, 0.6), @(-0.6, 0.5, -0.5))
$rf = @(@(0, 2, 4), @(2, 1, 4), @(1, 3, 4), @(3, 0, 4), @(0, 2, 5), @(2, 1, 5), @(1, 3, 5), @(3, 0, 5))
foreach ($f in $rf) { Add-Tri $rock $rv[$f[0]] $rv[$f[1]] $rv[$f[2]] @(0, 0.2, 0) }
$bale = New-Part; Add-Cone $bale 0.75 0 0.75 1.2 10 0
$acc = @{}
foreach ($nm in 'trunk', 'leaf', 'rock', 'bale') { $pt = Get-Variable $nm -ValueOnly; $acc[$nm] = @((Add-Floats $pt.p 3 $true), (Add-Floats $pt.n 3 $false)) }

# ---- placement: trees in a band 1.5 to 6 m inside the map edge, where no circuit runs ----
$seed = 7; function Rnd { $script:seed = ($script:seed * 1103515245 + 12345) % 2147483648; $script:seed / 2147483648 }
$nodes = New-Object System.Collections.ArrayList
[void]$nodes.Add('{"name":"terrain","mesh":0}')
$t = 0
for ($s = -$SX + 3; $s -le $SX - 3; $s += 6.5) { foreach ($side in -1, 1) {
  $x = $s + ((Rnd) - 0.5) * 2.5; $z = $side * ($SZ - 1.5 - (Rnd) * 4.5); $t++
  [void]$nodes.Add('{"name":"solid_tree.' + $t.ToString('000') + '","mesh":1,"translation":[' + (F $x) + ',' + (F ((Hgt $x $z) - 0.1)) + ',' + (F $z) + '],"scale":[1,' + (F (0.8 + (Rnd) * 0.45)) + ',1]}') } }
for ($s = -$SZ + 9; $s -le $SZ - 9; $s += 6.5) { foreach ($side in -1, 1) {
  $z = $s + ((Rnd) - 0.5) * 2.5; $x = $side * ($SX - 1.5 - (Rnd) * 4.5); $t++
  [void]$nodes.Add('{"name":"solid_tree.' + $t.ToString('000') + '","mesh":1,"translation":[' + (F $x) + ',' + (F ((Hgt $x $z) - 0.1)) + ',' + (F $z) + '],"scale":[1,' + (F (0.8 + (Rnd) * 0.45)) + ',1]}') } }
$r = 0
foreach ($c in @(@(-68, -43), @(68, -43), @(-68, 43), @(68, 43), @(-60, 44), @(61, -44))) { $r++; $sc = 1.4 + (Rnd) * 0.8; $th = (Rnd) * 3
  [void]$nodes.Add('{"name":"solid_rock.' + $r.ToString('000') + '","mesh":2,"translation":[' + (F $c[0]) + ',' + (F (Hgt $c[0] $c[1])) + ',' + (F $c[1]) + '],"rotation":[0,' + (F ([Math]::Sin($th))) + ',0,' + (F ([Math]::Cos($th))) + '],"scale":[' + (F ($sc * 1.3)) + ',' + (F $sc) + ',' + (F $sc) + ']}') }
$b = 0
foreach ($c in @(@(-71, 0), @(-71, 3), @(71, -2), @(0, -47), @(2.5, -47))) { $b++
  [void]$nodes.Add('{"name":"hay_bale.' + $b.ToString('000') + '","mesh":3,"translation":[' + (F $c[0]) + ',' + (F (Hgt $c[0] $c[1])) + ',' + (F $c[1]) + ']}') }

# ---- track: a closed loop of edges (what a Blender curve exports as with Loose Edges on), starting top middle ----
$trkPts = New-Object System.Collections.Generic.List[double]; $trkIdx = New-Object System.Collections.Generic.List[int]; $trkN = 96
for ($k = 0; $k -lt $trkN; $k++) { $a = -[Math]::PI / 2 + 2 * [Math]::PI * $k / $trkN
  $x = 50 * [Math]::Cos($a) + 9 * [Math]::Cos(3 * $a); $z = 30 * [Math]::Sin($a) + 5 * [Math]::Sin(2 * $a)
  $trkPts.Add($x); $trkPts.Add((Hgt $x $z) + 0.1); $trkPts.Add($z); $trkIdx.Add($k); $trkIdx.Add(($k + 1) % $trkN) }
$kP = Add-Floats $trkPts 3 $true; $kI = Add-Indices $trkIdx
[void]$nodes.Add('{"name":"track","mesh":4}')

# ---- JSON + GLB container ----
Pad4; $bin = $ms.ToArray()
$prim = { param($p, $n, $m) '{"attributes":{"POSITION":' + $p + ',"NORMAL":' + $n + '},"material":' + $m + '}' }
$meshes = @(
  ('{"name":"terrain","primitives":[{"attributes":{"POSITION":' + $tP + ',"NORMAL":' + $tN + '},"indices":' + $tI + ',"material":0}]}'),
  ('{"name":"tree","primitives":[' + (& $prim $acc.trunk[0] $acc.trunk[1] 1) + ',' + (& $prim $acc.leaf[0] $acc.leaf[1] 2) + ']}'),
  ('{"name":"rock","primitives":[' + (& $prim $acc.rock[0] $acc.rock[1] 3) + ']}'),
  ('{"name":"bale","primitives":[' + (& $prim $acc.bale[0] $acc.bale[1] 4) + ']}'),
  ('{"name":"track","primitives":[{"attributes":{"POSITION":' + $kP + '},"indices":' + $kI + ',"mode":1}]}'))
$mat = { param($n, $r, $g, $b) '{"name":"' + $n + '","pbrMetallicRoughness":{"baseColorFactor":[' + (F $r) + ',' + (F $g) + ',' + (F $b) + ',1],"metallicFactor":0,"roughnessFactor":1}}' }
$mats = @((& $mat 'grass' 0.2 0.5 0.18), (& $mat 'bark' 0.33 0.2 0.1), (& $mat 'leaves' 0.12 0.38 0.14), (& $mat 'stone' 0.5 0.49 0.46), (& $mat 'hay' 0.85 0.7 0.3))
$vj = $views | ForEach-Object { '{"buffer":0,"byteOffset":' + $_.o + ',"byteLength":' + $_.l + ',"target":' + $_.t + '}' }
$aj = $accs | ForEach-Object { $s = '{"bufferView":' + $_.v + ',"componentType":' + $_.ct + ',"count":' + $_.n + ',"type":"' + $_.type + '"'
  if ($_.mn.Count) { $s += ',"min":[' + (($_.mn | ForEach-Object { F $_ }) -join ',') + '],"max":[' + (($_.mx | ForEach-Object { F $_ }) -join ',') + ']' }; $s + '}' }
$sceneNodes = (0..($nodes.Count - 1)) -join ','
$json = '{"asset":{"version":"2.0","generator":"Drift Rivals make-sample-map.ps1"},"scene":0,"scenes":[{"name":"Scene","nodes":[' + $sceneNodes + ']}],' +
  '"nodes":[' + ($nodes -join ',') + '],"meshes":[' + ($meshes -join ',') + '],"materials":[' + ($mats -join ',') + '],' +
  '"accessors":[' + ($aj -join ',') + '],"bufferViews":[' + ($vj -join ',') + '],"buffers":[{"byteLength":' + $bin.Length + '}]}'
$jb = [Text.Encoding]::UTF8.GetBytes($json); $pad = (4 - $jb.Length % 4) % 4; $jb = [byte[]]($jb + [byte[]](@(32) * $pad))
$o = New-Object System.IO.MemoryStream; $w = New-Object System.IO.BinaryWriter($o)
$w.Write([uint32]0x46546C67); $w.Write([uint32]2); $w.Write([uint32](12 + 8 + $jb.Length + 8 + $bin.Length))
$w.Write([uint32]$jb.Length); $w.Write([uint32]0x4E4F534A); $w.Write($jb)
$w.Write([uint32]$bin.Length); $w.Write([uint32]0x004E4942); $w.Write($bin)
$dir = Split-Path $Out; if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
[IO.File]::WriteAllBytes([IO.Path]::GetFullPath($Out), $o.ToArray())
Write-Output ("Wrote {0} ({1:N0} bytes, {2} objects)" -f $Out, $o.Length, $nodes.Count)
