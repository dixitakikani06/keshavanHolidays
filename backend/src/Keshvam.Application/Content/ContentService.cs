using System.Text.RegularExpressions;

namespace Keshvam.Application.Content;

public record ContentFieldDto(string Key, string Page, string Label, ContentKind Kind, string Value);

public partial class ContentService(IAppDbContext db)
{
    public async Task<Dictionary<string, string>> ValuesAsync(CancellationToken ct)
    {
        var saved = await db.Content.AsNoTracking().ToDictionaryAsync(c => c.Key, c => c.Value, ct);
        return ContentCatalog.Fields.ToDictionary(f => f.Key, f => saved.GetValueOrDefault(f.Key, f.Default));
    }

    public async Task<List<ContentFieldDto>> FieldsAsync(CancellationToken ct)
    {
        var v = await ValuesAsync(ct);
        return [.. ContentCatalog.Fields.Select(f => new ContentFieldDto(f.Key, f.Page, f.Label, f.Kind, v[f.Key]))];
    }

    public async Task SaveAsync(Dictionary<string, string> changes, CancellationToken ct)
    {
        foreach (var (key, raw) in changes)
        {
            if (!ContentCatalog.ByKey.TryGetValue(key, out var f)) throw new RuleException($"\"{key}\" is not an editable field.");
            var value = (raw ?? "").Trim();
            if (value.Length > (f.Kind == ContentKind.Paragraph ? 4000 : 300)) throw new RuleException($"{f.Label} is too long.");
            if (f.Kind == ContentKind.Photo && !PhotoPath().IsMatch(value)) throw new RuleException($"{f.Label}: choose a photo from the photo library.");
            if (f.Kind == ContentKind.Link && value != "" && !(Uri.TryCreate(value, UriKind.Absolute, out var u) && u.Scheme is "https" or "http"))
                throw new RuleException($"{f.Label} must start with https://");

            var item = await db.Content.FindAsync([key], ct);
            if (item is null) db.Content.Add(item = new ContentItem { Key = key });
            item.Value = value;
            item.UpdatedAt = DateTime.UtcNow;
        }
        await db.SaveChangesAsync(ct);
    }

    [GeneratedRegex(@"^/uploads/[A-Za-z0-9/_-]+\.webp$")] private static partial Regex PhotoPath();
}
