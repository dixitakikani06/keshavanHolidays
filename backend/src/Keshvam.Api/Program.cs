using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Keshvam.Api.Setup;
using Keshvam.Application;
using Keshvam.Infrastructure;
using Keshvam.Infrastructure.Persistence;
using Keshvam.Infrastructure.Persistence.Seed;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var cfg = builder.Configuration;
var uploads = Path.GetFullPath(cfg["Storage:UploadsPath"] ?? "uploads", builder.Environment.ContentRootPath);
Directory.CreateDirectory(uploads);
var files = new PrivateFiles(Path.GetFullPath(cfg["Storage:PrivatePath"] ?? "App_Data", builder.Environment.ContentRootPath));
builder.Services.AddSingleton(files);
// Keeps people signed in when the server restarts.
builder.Services.AddDataProtection().SetApplicationName("Keshvam").PersistKeysToFileSystem(new DirectoryInfo(files.Keys));

builder.Services.AddApplication().AddInfrastructure(
    cfg.GetConnectionString("Default") ?? throw new InvalidOperationException("ConnectionStrings:Default is missing."), uploads);
builder.Services.AddAdminAuth(builder.Environment.IsDevelopment());
builder.Services.AddExceptionHandler<ErrorHandler>().AddProblemDetails();
builder.Services.AddControllers().AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false)));
builder.Services.AddResponseCompression(o => o.EnableForHttps = false);
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.OnRejected = async (c, ct) => await c.HttpContext.Response.WriteAsJsonAsync(new { title = "Too many tries. Please wait a few minutes." }, ct);
    void PerVisitor(string name, int count, TimeSpan window) => o.AddPolicy(name, http => RateLimitPartition.GetFixedWindowLimiter(
        http.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new FixedWindowRateLimiterOptions { PermitLimit = count, Window = window }));
    PerVisitor("login", cfg.GetValue("Limits:LoginPerMinute", 10), TimeSpan.FromMinutes(1));
    PerVisitor("enquiry", cfg.GetValue("Limits:EnquiryPer10Minutes", 6), TimeSpan.FromMinutes(10));
});

var app = builder.Build();
var adminPath = "/" + (cfg["Admin:Path"] ?? "keshvam-desk").Trim('/');

app.UseExceptionHandler();
app.Use(async (c, next) =>
{
    var h = c.Response.Headers;
    h.XContentTypeOptions = "nosniff";
    h["Referrer-Policy"] = "strict-origin-when-cross-origin";
    h.ContentSecurityPolicy = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-src 'self' https://www.google.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";
    if (c.Request.Path.StartsWithSegments(adminPath) || c.Request.Path.StartsWithSegments("/api")) h["X-Robots-Tag"] = "noindex, nofollow";
    if (c.Request.Path.StartsWithSegments("/api")) h.CacheControl = "no-store";
    await next();
});
if (!app.Environment.IsDevelopment()) { app.UseHsts(); app.UseHttpsRedirection(); }
app.UseResponseCompression();
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploads), RequestPath = "/uploads",
    OnPrepareResponse = c => c.Context.Response.Headers.CacheControl = "public,max-age=2592000"
});
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapFallback("/api/{**rest}", () => Results.Problem(statusCode: 404, title: "Not found"));
app.MapFallback("/uploads/{**rest}", () => Results.NotFound());
app.MapSpa("admin-app", adminPath);
app.MapSpa("site-app", "");

using (var scope = app.Services.CreateScope())
{
    if (cfg.GetValue("Database:MigrateOnStart", true)) await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    var user = cfg["Admin:FirstUsername"] ?? "admin";
    if (await scope.ServiceProvider.GetRequiredService<DbSeeder>().SeedAsync(user, cfg["Admin:FirstPassword"]) is { } password)
        app.Logger.LogWarning("First admin created. Username and temporary password are in {File}", files.Remember(user, password));
}
app.Run();

public partial class Program;
