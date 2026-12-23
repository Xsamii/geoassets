using System.Text;

namespace GeoAssets.Shared;

public static class Rules
{
    public static string Text(string? value, int min, int max, bool trim = true)
    {
        if (value is null) throw new ApiFault(422, "INVALID_INPUT");
        if (trim) value = value.Trim();
        var count = 0;
        for (var i = 0; i < value.Length; i++)
        {
            if (value[i] == '\0') throw new ApiFault(422, "INVALID_INPUT");
            if (char.IsHighSurrogate(value[i])) { if (++i >= value.Length || !char.IsLowSurrogate(value[i])) throw new ApiFault(422, "INVALID_INPUT"); }
            else if (char.IsLowSurrogate(value[i])) throw new ApiFault(422, "INVALID_INPUT");
            count++;
        }
        if (count < min || count > max) throw new ApiFault(422, "INVALID_INPUT");
        return value;
    }
    public static GeoPoint Point(GeoPoint? p)
    {
        if (p is null || p.Type != "Point" || p.Coordinates is null || p.Coordinates.Length != 2 ||
           !double.IsFinite(p.Coordinates[0]) || !double.IsFinite(p.Coordinates[1]) ||
           Math.Abs(p.Coordinates[0]) > 180 || Math.Abs(p.Coordinates[1]) > 90) throw new ApiFault(422, "INVALID_INPUT");
        return p;
    }
    public static string Normalize(string value)
    {
        var b = new StringBuilder();
        foreach (var c in value)
        {
            if (c == '\u0640' || c is >= '\u064b' and <= '\u065f' || c == '\u0670') continue;
            b.Append(c switch { 'أ' or 'إ' or 'آ' => 'ا', 'ى' => 'ي', 'ة' => 'ه', >= 'A' and <= 'Z' => (char)(c + 32), _ => c });
        }
        return b.ToString();
    }
    public static string LiteralPattern(string s) => "%" + Normalize(s).Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_") + "%";
}
