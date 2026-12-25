using Microsoft.Extensions.FileProviders;

namespace Keshvam.Api.Setup;

/// <summary>Serves the built React apps in production. In development Vite serves them instead.</summary>
public static class SpaHosting
{
    public static void MapSpa(this WebApplication app, string folder, string path)
    {
        var dir = Path.Combine(app.Environment.ContentRootPath, folder);
        var index = Path.Combine(dir, "index.html");
        if (!File.Exists(index)) return;
        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = new PhysicalFileProvider(dir), RequestPath = path,
            OnPrepareResponse = c => c.Context.Response.Headers.CacheControl = c.Context.Request.Path.Value!.Contains("/assets/") ? "public,max-age=31536000,immutable" : "no-cache"
        });
        app.MapFallback($"{path}/{{**rest:nonfile}}", async c =>
        {
            c.Response.ContentType = "text/html; charset=utf-8";
            c.Response.Headers.CacheControl = "no-cache";
            await c.Response.SendFileAsync(index);
        });
    }
}
