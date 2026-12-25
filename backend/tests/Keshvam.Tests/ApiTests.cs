using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SkiaSharp;

namespace Keshvam.Tests;

public class ApiTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private static object Trip(string title, bool published = true, object[]? days = null) => new
    {
        title, type = "India", summary = "A short line", photo = "/uploads/seed/goa.webp", photoFocus = 50, isPublished = published, price = 25000.50,
        days = days ?? [new { title = "Arrive", text = "Pickup" }, new { title = "Leave", text = "" }], inclusions = new[] { new { text = "Breakfast", isIncluded = true } }, photos = Array.Empty<object>()
    };
    private static async Task<JsonElement> Json(HttpResponseMessage r) { Assert.True(r.IsSuccessStatusCode, await r.Content.ReadAsStringAsync()); return await r.Content.ReadFromJsonAsync<JsonElement>(); }
    private async Task<bool> OnSite(string list, string field, string value) =>
        (await api.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/site")).GetProperty(list).EnumerateArray().Any(x => x.GetProperty(field).GetString() == value);
    private static byte[] Photo(int w, int h, SKEncodedImageFormat f = SKEncodedImageFormat.Jpeg)
    {
        using var b = new SKBitmap(w, h); using (var c = new SKCanvas(b)) c.Clear(SKColors.Teal);
        return b.Encode(f, 90).ToArray();
    }
    private static Task<HttpResponseMessage> Upload(HttpClient c, byte[] bytes, string name)
    {
        var part = new ByteArrayContent(bytes); part.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
        return c.PostAsync("/api/admin/media", new MultipartFormDataContent { { part, "file", name } });
    }

    [Fact]
    public async Task Site_has_starting_content_and_hides_team_drafts()
    {
        var s = await api.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/site");
        Assert.Equal(4, s.GetProperty("reviews").GetArrayLength());
        Assert.Equal("Your dream", s.GetProperty("content").GetProperty("home.line1").GetString());
        Assert.False(await OnSite("team", "name", "Rahul Parmar"));
    }

    [Theory]
    [InlineData("trips"), InlineData("reviews"), InlineData("services"), InlineData("team"), InlineData("content"), InlineData("media"), InlineData("enquiries"), InlineData("users"), InlineData("dashboard")]
    public async Task Admin_needs_a_login(string path) => Assert.Equal(HttpStatusCode.Unauthorized, (await api.Client().GetAsync("/api/admin/" + path)).StatusCode);

    [Fact]
    public async Task Changes_without_the_admin_header_are_refused()
    {
        var c = await api.AdminAsync();
        c.DefaultRequestHeaders.Remove("X-Keshvam-Admin");
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/admin/trips", Trip("No header"))).StatusCode);
    }

    [Fact]
    public async Task Trip_can_be_added_edited_hidden_and_removed()
    {
        var c = await api.AdminAsync();
        var t = await Json(await c.PostAsJsonAsync("/api/admin/trips", Trip("Spiti Valley")));
        var id = t.GetProperty("id").GetInt32();
        Assert.Equal("spiti-valley", t.GetProperty("slug").GetString());
        Assert.True(await OnSite("trips", "title", "Spiti Valley"));
        var pub = await api.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/trips/spiti-valley");
        Assert.Equal(2, pub.GetProperty("days").GetArrayLength());
        Assert.Equal(25000.50m, pub.GetProperty("price").GetDecimal());

        await Json(await c.PutAsJsonAsync($"/api/admin/trips/{id}", Trip("Spiti Valley", false, [new { title = "Only day", text = "x" }])));
        Assert.False(await OnSite("trips", "title", "Spiti Valley"));
        Assert.Equal(HttpStatusCode.NotFound, (await api.CreateClient().GetAsync("/api/public/trips/spiti-valley")).StatusCode);
        Assert.Equal(1, await api.QueryAsync(d => d.Set<Keshvam.Domain.Entities.TripDay>().CountAsync(x => x.TripId == id)));

        Assert.Equal(HttpStatusCode.NoContent, (await c.DeleteAsync($"/api/admin/trips/{id}")).StatusCode);
        Assert.Equal(0, await api.QueryAsync(d => d.Set<Keshvam.Domain.Entities.TripDay>().CountAsync(x => x.TripId == id)));
    }

    [Fact]
    public async Task Bad_trips_are_refused()
    {
        var c = await api.AdminAsync();
        Assert.Equal(HttpStatusCode.Conflict, (await c.PostAsJsonAsync("/api/admin/trips", Trip("Goa"))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/admin/trips", Trip(""))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/admin/trips", Trip("Bad day", true, [new { title = "", text = "" }]))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/admin/reviews", new { customerName = "A", tripName = "B", quote = "C", photo = "https://evil.example/x.webp" })).StatusCode);
    }

    [Fact]
    public async Task Order_is_saved()
    {
        var c = await api.AdminAsync();
        var ids = (await c.GetFromJsonAsync<JsonElement>("/api/admin/services")).EnumerateArray().Select(x => x.GetProperty("id").GetInt32()).Reverse().ToList();
        (await c.PutAsJsonAsync("/api/admin/services/order", ids)).EnsureSuccessStatusCode();
        Assert.Equal(ids, (await c.GetFromJsonAsync<JsonElement>("/api/admin/services")).EnumerateArray().Select(x => x.GetProperty("id").GetInt32()));
    }

    [Fact]
    public async Task Text_can_change_but_only_known_fields_and_safe_links()
    {
        var c = await api.AdminAsync();
        Assert.Equal(HttpStatusCode.NoContent, (await c.PutAsJsonAsync("/api/admin/content", new Dictionary<string, string> { ["tours.title"] = "Our trips" })).StatusCode);
        Assert.Equal("Our trips", (await api.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/site")).GetProperty("content").GetProperty("tours.title").GetString());
        foreach (var (k, v) in new[] { ("nope", "x"), ("contact.facebook", "javascript:alert(1)"), ("tours.photo", "../secret") })
            Assert.Equal(HttpStatusCode.Conflict, (await c.PutAsJsonAsync("/api/admin/content", new Dictionary<string, string> { [k] = v })).StatusCode);
    }

    [Fact]
    public async Task Enquiry_reaches_the_dashboard_and_robots_do_not()
    {
        var site = api.CreateClient();
        Assert.Equal(HttpStatusCode.NoContent, (await site.PostAsJsonAsync("/api/public/enquiries", new { name = "Asha Test", phone = "+91 98765 43210", email = "", destination = "Bali", travellers = "2", source = "Home page" })).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await site.PostAsJsonAsync("/api/public/enquiries", new { name = "Robot Test", phone = "9876543210", website = "spam" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await site.PostAsJsonAsync("/api/public/enquiries", new { name = "", phone = "12" })).StatusCode);
        var c = await api.AdminAsync();
        var found = await c.GetFromJsonAsync<JsonElement>("/api/admin/enquiries?search=Test&status=New");
        Assert.Equal(1, found.GetProperty("total").GetInt32());
        var id = found.GetProperty("items")[0].GetProperty("id").GetInt32();
        var saved = await Json(await c.PutAsJsonAsync($"/api/admin/enquiries/{id}", new { status = "Quoted", staffNotes = "Called" }));
        Assert.Equal("Quoted", saved.GetProperty("status").GetString());
        Assert.True((await c.GetFromJsonAsync<JsonElement>("/api/admin/dashboard")).GetProperty("enquiries").GetProperty("Quoted").GetInt32() >= 1);
    }

    [Fact]
    public async Task Photos_are_checked_shrunk_and_protected_while_in_use()
    {
        var c = await api.AdminAsync();
        Assert.Equal(HttpStatusCode.Conflict, (await Upload(c, "<script>not a photo</script>"u8.ToArray(), "x.jpg")).StatusCode);
        var m = await Json(await Upload(c, Photo(3000, 1500), "../../Beach.jpg"));
        Assert.Equal((2000, 1000, "Beach.jpg"), (m.GetProperty("width").GetInt32(), m.GetProperty("height").GetInt32(), m.GetProperty("originalName").GetString()));
        var url = m.GetProperty("url").GetString()!;
        var id = m.GetProperty("id").GetInt32();
        Assert.Equal("image/webp", (await api.CreateClient().GetAsync(url)).Content.Headers.ContentType!.MediaType);

        var r = await Json(await c.PostAsJsonAsync("/api/admin/reviews", new { customerName = "Photo user", tripName = "Goa", quote = "Nice", photo = url }));
        Assert.Equal(HttpStatusCode.Conflict, (await c.DeleteAsync($"/api/admin/media/{id}")).StatusCode);
        await c.DeleteAsync($"/api/admin/reviews/{r.GetProperty("id").GetInt32()}");
        Assert.Equal(HttpStatusCode.NoContent, (await c.DeleteAsync($"/api/admin/media/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await api.CreateClient().GetAsync(url)).StatusCode);
    }

    [Fact]
    public async Task Sideways_phone_photos_are_turned_upright()
    {
        // A JPEG with EXIF orientation 6 (phone held upright, sensor sideways).
        byte[] jpg = Photo(400, 200), exif = [0xFF, 0xE1, 0, 34, .. "Exif\0\0"u8, .. "MM"u8, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0];
        var m = await Json(await Upload(await api.AdminAsync(), [.. jpg[..2], .. exif, .. jpg[2..]], "phone.jpg"));
        Assert.Equal((200, 400), (m.GetProperty("width").GetInt32(), m.GetProperty("height").GetInt32()));
    }

    [Fact]
    public async Task Passwords_are_never_stored_or_returned_and_new_users_must_change_theirs()
    {
        var c = await api.AdminAsync();
        Assert.Equal(HttpStatusCode.Conflict, (await c.PostAsJsonAsync("/api/admin/users", new { username = "weak", displayName = "Weak", password = "password123" })).StatusCode);
        var body = await (await c.PostAsJsonAsync("/api/admin/users", new { username = "meera", displayName = "Meera", password = "orange kite 4471" })).Content.ReadAsStringAsync();
        Assert.DoesNotContain("kite", body); Assert.DoesNotContain("hash", body, StringComparison.OrdinalIgnoreCase);
        var hash = await api.QueryAsync(d => d.AdminUsers.Where(u => u.Username == "meera").Select(u => u.PasswordHash).SingleAsync());
        Assert.DoesNotContain("kite", hash); Assert.True(hash.Length > 60);

        var m = await api.AdminAsync("meera", "orange kite 4471");
        Assert.Equal(HttpStatusCode.Forbidden, (await m.GetAsync("/api/admin/users")).StatusCode);
        (await m.PostAsJsonAsync("/api/admin/auth/change-password", new { currentPassword = "orange kite 4471", newPassword = "quiet harbour 92 leaf" })).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.OK, (await m.GetAsync("/api/admin/users")).StatusCode);

        // Switching a login off ends its open session at once.
        var id = await api.QueryAsync(d => d.AdminUsers.Where(u => u.Username == "meera").Select(u => u.Id).SingleAsync());
        (await c.PutAsJsonAsync($"/api/admin/users/{id}", new { displayName = "Meera", isActive = false })).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Unauthorized, (await m.GetAsync("/api/admin/users")).StatusCode);
    }

    [Fact]
    public async Task Five_wrong_passwords_pause_the_login()
    {
        var c = await api.AdminAsync();
        (await c.PostAsJsonAsync("/api/admin/users", new { username = "locked", displayName = "Locked", password = "orange kite 4471" })).EnsureSuccessStatusCode();
        var x = api.Client();
        for (var i = 0; i < 5; i++) Assert.Equal(HttpStatusCode.Unauthorized, (await x.PostAsJsonAsync("/api/admin/auth/login", new { username = "locked", password = "wrong" })).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await x.PostAsJsonAsync("/api/admin/auth/login", new { username = "locked", password = "orange kite 4471" })).StatusCode);
    }

    [Fact]
    public async Task You_cannot_lock_yourself_out()
    {
        var c = await api.AdminAsync();
        var me = (await c.GetFromJsonAsync<JsonElement>("/api/admin/auth/me")).GetProperty("id").GetInt32();
        Assert.Equal(HttpStatusCode.Conflict, (await c.DeleteAsync($"/api/admin/users/{me}")).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await c.PutAsJsonAsync($"/api/admin/users/{me}", new { displayName = "Me", isActive = false })).StatusCode);
    }
}
