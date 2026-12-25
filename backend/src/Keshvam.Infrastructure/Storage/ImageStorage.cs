using SkiaSharp;

namespace Keshvam.Infrastructure.Storage;

public class StorageOptions { public string UploadsPath { get; set; } = "uploads"; }

/// <summary>
/// Decodes each upload and writes a fresh WebP. This rejects files that only pretend to be photos,
/// removes hidden data such as GPS location, and keeps pages fast.
/// </summary>
public class ImageStorage(StorageOptions options) : IImageStorage
{
    private const int MaxSide = 2000;
    private const long MaxPixels = 60_000_000;

    public async Task<StoredImage> SaveAsync(Stream input, CancellationToken ct)
    {
        using var ms = new MemoryStream();
        await input.CopyToAsync(ms, ct);
        using var data = SKData.CreateCopy(ms.ToArray());
        using var codec = SKCodec.Create(data) ?? throw new RuleException("That file is not a photo we can read. Use JPG, PNG or WebP.");
        if ((long)codec.Info.Width * codec.Info.Height > MaxPixels) throw new RuleException("That photo is too large. Use one under 60 megapixels.");
        using var raw = SKBitmap.Decode(codec) ?? throw new RuleException("That photo looks damaged. Try saving it again.");

        var o = codec.EncodedOrigin;
        var turned = o is SKEncodedOrigin.RightTop or SKEncodedOrigin.LeftBottom or SKEncodedOrigin.LeftTop or SKEncodedOrigin.RightBottom;
        int fw = turned ? raw.Height : raw.Width, fh = turned ? raw.Width : raw.Height;
        var scale = Math.Min(1f, (float)MaxSide / Math.Max(fw, fh));
        int w = Math.Max(1, (int)MathF.Round(fw * scale)), h = Math.Max(1, (int)MathF.Round(fh * scale));

        using var surface = SKSurface.Create(new SKImageInfo(w, h, SKColorType.Rgba8888, SKAlphaType.Premul)) ?? throw new RuleException("That photo could not be processed.");
        var c = surface.Canvas;
        c.Clear(SKColors.Transparent);
        c.Scale((float)w / fw, (float)h / fh);
        switch (o)
        {
            case SKEncodedOrigin.TopRight: c.Translate(fw, 0); c.Scale(-1, 1); break;
            case SKEncodedOrigin.BottomRight: c.Translate(fw, fh); c.RotateDegrees(180); break;
            case SKEncodedOrigin.BottomLeft: c.Translate(0, fh); c.Scale(1, -1); break;
            case SKEncodedOrigin.LeftTop: c.RotateDegrees(90); c.Scale(1, -1); break;
            case SKEncodedOrigin.RightTop: c.Translate(fw, 0); c.RotateDegrees(90); break;
            case SKEncodedOrigin.RightBottom: c.Translate(fw, fh); c.RotateDegrees(90); c.Scale(-1, 1); break;
            case SKEncodedOrigin.LeftBottom: c.Translate(0, fh); c.RotateDegrees(-90); break;
        }
        using (var img = SKImage.FromBitmap(raw)) c.DrawImage(img, 0, 0, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
        using var snap = surface.Snapshot();
        using var webp = snap.Encode(SKEncodedImageFormat.Webp, 82);

        var folder = DateTime.UtcNow.ToString("yyyyMM");
        var name = Guid.NewGuid().ToString("N") + ".webp";
        Directory.CreateDirectory(Path.Combine(options.UploadsPath, folder));
        await File.WriteAllBytesAsync(Path.Combine(options.UploadsPath, folder, name), webp.ToArray(), ct);
        return new($"/uploads/{folder}/{name}", w, h, webp.Size);
    }

    public void Delete(string url)
    {
        var root = Path.GetFullPath(options.UploadsPath);
        var full = Path.GetFullPath(Path.Combine(root, url["/uploads/".Length..]));
        if (full.StartsWith(root + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) && File.Exists(full)) File.Delete(full);
    }
}
