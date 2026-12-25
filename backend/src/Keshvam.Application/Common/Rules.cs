using System.Text;
using System.Globalization;

namespace Keshvam.Application.Common;

/// <summary>Photos must come from our own upload folder, never another website.</summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public class PhotoUrlAttribute() : RegularExpressionAttribute(@"^(/uploads/[A-Za-z0-9/_-]+\.webp)?$")
{
    public override string FormatErrorMessage(string name) => "Choose a photo from the photo library.";
}

public static class Text
{
    public static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

    public static string Slug(string s)
    {
        var sb = new StringBuilder();
        foreach (var c in s.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) == UnicodeCategory.NonSpacingMark) continue;
            if (char.IsAsciiLetterOrDigit(c)) sb.Append(c);
            else if (sb.Length > 0 && sb[^1] != '-') sb.Append('-');
        }
        return sb.ToString().Trim('-');
    }
}
