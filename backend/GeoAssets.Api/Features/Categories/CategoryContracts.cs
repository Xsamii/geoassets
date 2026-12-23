namespace GeoAssets.Features.Categories;

public sealed record CategoryWrite(string NameAr, string NameEn);
public sealed record Category(long Id, string NameAr, string NameEn, long Version);
