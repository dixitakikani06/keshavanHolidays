namespace Keshvam.Application.Common;

/// <summary>The only view of the database that business code sees.</summary>
public interface IAppDbContext
{
    DbSet<Trip> Trips { get; }
    DbSet<Review> Reviews { get; }
    DbSet<ServiceItem> Services { get; }
    DbSet<TeamMember> Team { get; }
    DbSet<ContentItem> Content { get; }
    DbSet<MediaAsset> Media { get; }
    DbSet<Enquiry> Enquiries { get; }
    DbSet<AdminUser> AdminUsers { get; }
    DbSet<T> Set<T>() where T : class;
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

public record StoredImage(string Url, int Width, int Height, long Bytes);

public interface IImageStorage
{
    /// <summary>Checks that the stream is a real photo, re-encodes it and stores it.</summary>
    Task<StoredImage> SaveAsync(Stream input, CancellationToken ct);
    void Delete(string url);
}

public interface IPasswordService
{
    string Hash(string password);
    bool Verify(string hash, string password);
}

public class NotFoundException(string what) : Exception($"{what} was not found.");

/// <summary>A rule was broken; the message is safe to show to staff.</summary>
public class RuleException(string message) : Exception(message);
