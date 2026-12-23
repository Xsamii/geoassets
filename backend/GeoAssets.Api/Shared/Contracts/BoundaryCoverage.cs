namespace GeoAssets.Shared;

/// <summary>A reference boundary's coverage result; callers decide its business meaning.</summary>
public sealed record BoundaryCoverage(long Id, bool Inside);
