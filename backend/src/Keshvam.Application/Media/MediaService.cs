namespace Keshvam.Application.Media;

public record MediaDto(int Id, string Url, string OriginalName, int Width, int Height, long Bytes);

public class MediaService(IAppDbContext db, IImageStorage storage)
{
    public Task<List<MediaDto>> ListAsync(CancellationToken ct) => db.Media.AsNoTracking().OrderByDescending(m => m.Id)
        .Select(m => new MediaDto(m.Id, m.Url, m.OriginalName, m.Width, m.Height, m.Bytes)).ToListAsync(ct);

    public async Task<MediaDto> UploadAsync(Stream file, string name, CancellationToken ct)
    {
        var s = await storage.SaveAsync(file, ct);
        var clean = Path.GetFileName(name);
        var m = new MediaAsset { Url = s.Url, OriginalName = clean.Length > 200 ? clean[..200] : clean, Width = s.Width, Height = s.Height, Bytes = s.Bytes };
        db.Media.Add(m);
        await db.SaveChangesAsync(ct);
        return new(m.Id, m.Url, m.OriginalName, m.Width, m.Height, m.Bytes);
    }

    public async Task DeleteAsync(int id, CancellationToken ct)
    {
        var m = await db.Media.FindAsync([id], ct) ?? throw new NotFoundException("This photo");
        var u = m.Url;
        var used = await db.Trips.AnyAsync(t => t.Photo == u || t.Photos.Any(p => p.Url == u), ct)
            || await db.Reviews.AnyAsync(r => r.Photo == u, ct) || await db.Team.AnyAsync(t => t.Photo == u, ct)
            || await db.Services.AnyAsync(s => s.Photo == u, ct) || await db.Content.AnyAsync(c => c.Value == u, ct)
            || Content.ContentCatalog.Fields.Any(f => f.Default == u);
        if (used) throw new RuleException("This photo is used on the website. Replace it there first, then delete it.");
        db.Media.Remove(m);
        await db.SaveChangesAsync(ct);
        storage.Delete(u);
    }
}
