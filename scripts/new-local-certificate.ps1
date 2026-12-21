# Generates development-only files; never installs a certificate or changes trust.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$certDirectory = Join-Path ([IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))) '.local\tls'
New-Item -ItemType Directory -Path $certDirectory -Force | Out-Null
$certPath = Join-Path $certDirectory 'localhost.crt'
$keyPath = Join-Path $certDirectory 'localhost.key'
if ((Test-Path -LiteralPath $certPath) -or (Test-Path -LiteralPath $keyPath)) {
    throw 'Local TLS files already exist; preserve them rather than silently replacing them.'
}
$key = [Security.Cryptography.RSA]::Create(3072)
try {
    $request = [Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=localhost', $key, [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)
    $san = [Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
    $san.AddDnsName('localhost')
    $san.AddIpAddress([Net.IPAddress]::Loopback)
    $request.CertificateExtensions.Add($san.Build())
    $request.CertificateExtensions.Add([Security.Cryptography.X509Certificates.X509BasicConstraintsExtension]::new($false, $false, 0, $true))
    $request.CertificateExtensions.Add([Security.Cryptography.X509Certificates.X509KeyUsageExtension]::new([Security.Cryptography.X509Certificates.X509KeyUsageFlags]::DigitalSignature, $true))
    $usages = [Security.Cryptography.OidCollection]::new()
    [void]$usages.Add([Security.Cryptography.Oid]::new('1.3.6.1.5.5.7.3.1'))
    $request.CertificateExtensions.Add([Security.Cryptography.X509Certificates.X509EnhancedKeyUsageExtension]::new($usages, $true))
    $certificate = $request.CreateSelfSigned([DateTimeOffset]::UtcNow.AddMinutes(-5), [DateTimeOffset]::UtcNow.AddDays(30))
    try {
        [IO.File]::WriteAllText($certPath, $certificate.ExportCertificatePem())
        [IO.File]::WriteAllText($keyPath, $key.ExportPkcs8PrivateKeyPem())
        Write-Output 'Created development TLS files in .local/tls; no certificate store or trust setting was changed.'
    } finally { $certificate.Dispose() }
} finally { $key.Dispose() }
