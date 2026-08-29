<#
.SYNOPSIS
  public/dl 아래의 모든 .pptx를 같은 위치에 .pdf로 변환합니다. (웹 미리보기용)

.DESCRIPTION
  설치된 PowerPoint를 COM 자동화로 호출합니다. Windows + PowerPoint가 필요합니다.
  PDF가 이미 있고 원본보다 최신이면 건너뜁니다. -Force로 전부 다시 변환합니다.

.EXAMPLE
  npm run slides:pdf
  powershell -ExecutionPolicy Bypass -File scripts/pptx-to-pdf.ps1 -Force
#>
[CmdletBinding()]
param(
  [string]$Path = "public/dl",
  [switch]$Force
)

$ErrorActionPreference = "Stop"
$ppSaveAsPDF = 32

$root = Resolve-Path $Path
$sources = Get-ChildItem -Path $root -Filter *.pptx -Recurse -File

if ($sources.Count -eq 0) {
  Write-Host "변환할 .pptx 파일이 없습니다: $root"
  exit 0
}

$pending = @()
foreach ($src in $sources) {
  $dst = [System.IO.Path]::ChangeExtension($src.FullName, ".pdf")
  if (-not $Force -and (Test-Path $dst) -and ((Get-Item $dst).LastWriteTime -ge $src.LastWriteTime)) {
    Write-Host "건너뜀 (최신): $($src.Name)"
    continue
  }
  $pending += [pscustomobject]@{ Source = $src.FullName; Target = $dst; Name = $src.Name }
}

if ($pending.Count -eq 0) {
  Write-Host "모든 PDF가 최신 상태입니다."
  exit 0
}

Write-Host "PowerPoint를 여는 중..."
$app = New-Object -ComObject PowerPoint.Application

try {
  foreach ($item in $pending) {
    Write-Host "변환: $($item.Name)"
    $presentation = $app.Presentations.Open($item.Source, $true, $false, $false)
    try {
      $presentation.SaveAs($item.Target, $ppSaveAsPDF)
    }
    finally {
      $presentation.Close()
      [System.Runtime.InteropServices.Marshal]::ReleaseComObject($presentation) | Out-Null
    }
    $size = [math]::Round((Get-Item $item.Target).Length / 1MB, 1)
    Write-Host "  → $([System.IO.Path]::GetFileName($item.Target)) ($size MB)"
  }
}
finally {
  $app.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}

Write-Host "완료: $($pending.Count)개 변환"
