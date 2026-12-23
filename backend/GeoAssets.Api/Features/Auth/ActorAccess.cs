namespace GeoAssets.Features.Auth;

public static class ActorAccess
{
    internal static void Admin(HttpContext context)
    {
        if (((AppUser)context.Items["actor"]!).Role != "administrator")
            throw new ApiFault(403, "FORBIDDEN");
    }
}
