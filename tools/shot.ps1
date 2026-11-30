# shot.ps1  等几秒，把当前前台窗口截成 PNG，存到 slides/assets/shots/<Name>.png
# 状态：未在 Windows 上跑过。
# 用法：powershell -ExecutionPolicy Bypass -File tools/shot.ps1 -Name wb_01_layout -Delay 5
#       运行后在 Delay 秒内切到要截的窗口。
param(
  [Parameter(Mandatory = $true)][string]$Name,
  [int]$Delay = 5,
  [string]$OutDir = (Join-Path $PSScriptRoot "..\slides\assets\shots")
)
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attr, out RECT rect, int size);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
}
"@
[void][Win]::SetProcessDPIAware()
Write-Host "$Delay 秒后截图，请切到目标窗口"
Start-Sleep -Seconds $Delay
$h = [Win]::GetForegroundWindow()
$r = New-Object Win+RECT
# 9 = DWMWA_EXTENDED_FRAME_BOUNDS：不带窗口阴影的实际边界
[void][Win]::DwmGetWindowAttribute($h, 9, [ref]$r, [System.Runtime.InteropServices.Marshal]::SizeOf($r))
$w = $r.Right - $r.Left; $ht = $r.Bottom - $r.Top
$bmp = New-Object System.Drawing.Bitmap $w, $ht
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($r.Left, $r.Top, 0, 0, (New-Object System.Drawing.Size $w, $ht))
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$out = Join-Path $OutDir "$Name.png"
if (Test-Path $out) { Write-Host "已经有 $out，不覆盖。换个名字或先把旧图移走。"; exit 1 }
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Host "已存 $out  ${w}x${ht}"
