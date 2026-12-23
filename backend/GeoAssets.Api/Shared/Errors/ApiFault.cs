namespace GeoAssets.Shared;

public sealed class ApiFault(int status, string code, string? detail = null, object? nearby = null) : Exception(code)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
    public string? Detail { get; } = detail;
    public object? Nearby { get; } = nearby;
}
