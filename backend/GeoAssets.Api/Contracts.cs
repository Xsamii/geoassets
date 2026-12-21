using System.Text;
using System.Text.Json.Serialization;

namespace GeoAssets;

public sealed record LoginWrite(string Username, string Password);
public sealed record CategoryWrite(string NameAr, string NameEn);
public sealed record GeoPoint(string Type, double[] Coordinates);
public sealed record AssetWrite(string Name, long CategoryId, string Condition, GeoPoint Location,
    string PhotoAction, string Notes = "", string? NearbyConfirmation = null);
public sealed record NearbyWrite(long CategoryId, GeoPoint Location, long? ExcludeAssetId = null);
public sealed record AssetFilter(string? Q = null, long? CategoryId = null, string? Condition = null,
    DateOnly? FromDate = null, DateOnly? ToDate = null);
public sealed record AppUser(Guid Id, string Username, string FullName, string Role, bool IsActive, long Version,
    [property:JsonIgnore] string PasswordHash = "", [property:JsonIgnore] long SecurityVersion = 1);
public sealed record Category(long Id, string NameAr, string NameEn, long Version);
public sealed record Asset(long Id, string AssetNumber, string Name, long CategoryId, string Condition,
    GeoPoint Location, string Notes, bool HasPhoto, DateTime RegisteredAt, long Version);
public sealed record AssetSummary(long Id, string AssetNumber, string Name, long CategoryId, string Condition,
    GeoPoint Location, DateTime RegisteredAt, long Version);
public sealed record Candidate(long Id, string AssetNumber, string Name, string Condition, double DistanceMeters, long Version);
public sealed record NearbyResult(IReadOnlyList<Candidate> Candidates, string? ConfirmationToken, DateTimeOffset? ExpiresAt);
public sealed class ApiFault(int status, string code, string? detail = null, object? nearby = null) : Exception(code)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
    public string? Detail { get; } = detail;
    public object? Nearby { get; } = nearby;
}
public static class Rules
{
    public static string Text(string? value, int min, int max, bool trim = true)
    {
        if (value is null) throw new ApiFault(422,"INVALID_INPUT");
        if (trim) value = value.Trim();
        var count = 0;
        for (var i=0;i<value.Length;i++)
        {
            if (value[i]=='\0') throw new ApiFault(422,"INVALID_INPUT");
            if (char.IsHighSurrogate(value[i])) { if (++i>=value.Length || !char.IsLowSurrogate(value[i])) throw new ApiFault(422,"INVALID_INPUT"); }
            else if (char.IsLowSurrogate(value[i])) throw new ApiFault(422,"INVALID_INPUT");
            count++;
        }
        if(count<min || count>max) throw new ApiFault(422,"INVALID_INPUT");
        return value;
    }
    public static GeoPoint Point(GeoPoint? p)
    {
        if(p is null || p.Type!="Point" || p.Coordinates is null || p.Coordinates.Length!=2 ||
           !double.IsFinite(p.Coordinates[0]) || !double.IsFinite(p.Coordinates[1]) ||
           Math.Abs(p.Coordinates[0])>180 || Math.Abs(p.Coordinates[1])>90) throw new ApiFault(422,"INVALID_INPUT");
        return p;
    }
    public static string Condition(string? value) => value is "good" or "maintenance" or "out_of_service" ? value : throw new ApiFault(422,"INVALID_INPUT");
    public static string Normalize(string value)
    {
        var b = new StringBuilder();
        foreach(var c in value) { if(c=='\u0640' || c is >= '\u064b' and <= '\u065f' || c=='\u0670') continue;
            b.Append(c switch { 'أ' or 'إ' or 'آ'=>'ا','ى'=>'ي','ة'=>'ه',>= 'A' and <= 'Z'=>(char)(c+32),_=>c }); }
        return b.ToString();
    }
    public static string LiteralPattern(string s) => "%"+Normalize(s).Replace("\\","\\\\").Replace("%","\\%").Replace("_","\\_")+"%";
}
