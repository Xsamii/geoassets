using System.Text.Json.Serialization;

namespace GeoAssets.Features.Auth;

public sealed record LoginWrite(string Username, string Password);
public sealed record AppUser(Guid Id, string Username, string FullName, string Role, bool IsActive, long Version,
    [property: JsonIgnore] string PasswordHash = "", [property: JsonIgnore] long SecurityVersion = 1);
