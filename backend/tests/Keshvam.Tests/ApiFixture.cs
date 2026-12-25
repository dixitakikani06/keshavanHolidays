using System.Net.Http.Json;
using Keshvam.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Keshvam.Tests;

/// <summary>Runs the real API against its own database on LocalDB. It never touches the site's data.</summary>
public class ApiFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    private const string Db = @"Server=(localdb)\MSSQLLocalDB;Database=KeshvamHolidays_Test;Trusted_Connection=True;TrustServerCertificate=True";
    public const string First = "temporary-Falcon-29", Password = "river lantern mango 8";
    public string Folder { get; } = Path.Combine(Path.GetTempPath(), "keshvam-tests", Guid.NewGuid().ToString("N"));

    protected override void ConfigureWebHost(IWebHostBuilder b)
    {
        b.UseEnvironment("Development");
        b.UseSetting("ConnectionStrings:Default", Db);
        b.UseSetting("Storage:UploadsPath", Path.Combine(Folder, "uploads"));
        b.UseSetting("Storage:PrivatePath", Path.Combine(Folder, "private"));
        b.UseSetting("Admin:FirstPassword", First);
        b.UseSetting("Limits:LoginPerMinute", "1000");
        b.UseSetting("Limits:EnquiryPer10Minutes", "1000");
    }

    public async Task InitializeAsync()
    {
        await using (var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(Db).Options)) await db.Database.EnsureDeletedAsync();
        var c = Client();
        (await c.PostAsJsonAsync("/api/admin/auth/login", new { username = "admin", password = First })).EnsureSuccessStatusCode();
        // A temporary password opens nothing except the change-password form.
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, (await c.GetAsync("/api/admin/trips")).StatusCode);
        (await c.PostAsJsonAsync("/api/admin/auth/change-password", new { currentPassword = First, newPassword = Password })).EnsureSuccessStatusCode();
    }
    Task IAsyncLifetime.DisposeAsync() => Task.CompletedTask;

    public HttpClient Client(bool header = true)
    {
        var c = CreateClient();
        if (header) c.DefaultRequestHeaders.Add("X-Keshvam-Admin", "1");
        return c;
    }
    public async Task<HttpClient> AdminAsync(string user = "admin", string password = Password)
    {
        var c = Client();
        (await c.PostAsJsonAsync("/api/admin/auth/login", new { username = user, password })).EnsureSuccessStatusCode();
        return c;
    }
    public async Task<T> QueryAsync<T>(Func<AppDbContext, Task<T>> q) { using var s = Services.CreateScope(); return await q(s.ServiceProvider.GetRequiredService<AppDbContext>()); }
}
