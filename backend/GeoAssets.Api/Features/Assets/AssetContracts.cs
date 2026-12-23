namespace GeoAssets.Features.Assets;

public sealed record AssetWrite(string Name, long CategoryId, string Condition, GeoPoint Location,
    string PhotoAction, string Notes = "", string? NearbyConfirmation = null);
public sealed record NearbyWrite(long CategoryId, GeoPoint Location, long? ExcludeAssetId = null);
public sealed record AssetFilter(string? Q = null, long? CategoryId = null, string? Condition = null,
    DateOnly? FromDate = null, DateOnly? ToDate = null);
public sealed record Asset(long Id, string AssetNumber, string Name, long CategoryId, string Condition,
    GeoPoint Location, string Notes, bool HasPhoto, DateTime RegisteredAt, long Version);
public sealed record AssetSummary(long Id, string AssetNumber, string Name, long CategoryId, string Condition,
    GeoPoint Location, DateTime RegisteredAt, long Version);
public sealed record Candidate(long Id, string AssetNumber, string Name, string Condition, double DistanceMeters, long Version);
public sealed record NearbyResult(IReadOnlyList<Candidate> Candidates, string? ConfirmationToken, DateTimeOffset? ExpiresAt);
