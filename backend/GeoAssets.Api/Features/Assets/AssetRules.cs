using GeoAssets.Shared;

namespace GeoAssets.Features.Assets;

/// <summary>Asset-specific business validation; not part of common technical validation.</summary>
public static class AssetRules
{
    public static string Condition(string? value)
        => value is "good" or "maintenance" or "out_of_service"
            ? value
            : throw new ApiFault(422, "INVALID_INPUT");
}
