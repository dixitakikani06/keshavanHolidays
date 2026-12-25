namespace Keshvam.Infrastructure.Persistence.Configurations;

public class TripConfig : IEntityTypeConfiguration<Trip>
{
    public void Configure(EntityTypeBuilder<Trip> b)
    {
        b.ToTable("Trips", t =>
        {
            t.HasCheckConstraint("CK_Trips_PhotoFocus", "[PhotoFocus] BETWEEN 0 AND 100");
            t.HasCheckConstraint("CK_Trips_Price", "[Price] IS NULL OR [Price] >= 0");
        });
        b.Property(x => x.Title).HasMaxLength(120);
        b.Property(x => x.Slug).HasMaxLength(140);
        b.HasIndex(x => x.Slug).IsUnique();
        b.Property(x => x.Type).HasConversion<string>().HasMaxLength(20);
        b.HasIndex(x => new { x.IsPublished, x.Type, x.SortOrder });
        b.Property(x => x.Summary).HasMaxLength(200);
        b.Property(x => x.Description).HasMaxLength(4000);
        b.Property(x => x.Note).HasMaxLength(300);
        b.Property(x => x.Photo).HasMaxLength(260);
        b.Property(x => x.StartCity).HasMaxLength(80);
        b.Property(x => x.EndCity).HasMaxLength(80);
        b.Property(x => x.Price).HasPrecision(12, 2);
        b.HasMany(x => x.Days).WithOne().HasForeignKey(x => x.TripId).OnDelete(DeleteBehavior.Cascade);
        b.HasMany(x => x.Inclusions).WithOne().HasForeignKey(x => x.TripId).OnDelete(DeleteBehavior.Cascade);
        b.HasMany(x => x.Photos).WithOne().HasForeignKey(x => x.TripId).OnDelete(DeleteBehavior.Cascade);
    }
}
public class TripDayConfig : IEntityTypeConfiguration<TripDay>
{
    public void Configure(EntityTypeBuilder<TripDay> b) { b.ToTable("TripDays"); b.Property(x => x.Title).HasMaxLength(150); b.Property(x => x.Text).HasMaxLength(1500); }
}
public class TripInclusionConfig : IEntityTypeConfiguration<TripInclusion>
{
    public void Configure(EntityTypeBuilder<TripInclusion> b) { b.ToTable("TripInclusions"); b.Property(x => x.Text).HasMaxLength(200); }
}
public class TripPhotoConfig : IEntityTypeConfiguration<TripPhoto>
{
    public void Configure(EntityTypeBuilder<TripPhoto> b) { b.ToTable("TripPhotos"); b.Property(x => x.Url).HasMaxLength(260); b.Property(x => x.Alt).HasMaxLength(200); }
}
public class ReviewConfig : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> b)
    {
        b.ToTable("Reviews"); b.HasIndex(x => new { x.IsPublished, x.SortOrder });
        b.Property(x => x.CustomerName).HasMaxLength(100); b.Property(x => x.TripName).HasMaxLength(120);
        b.Property(x => x.Quote).HasMaxLength(1000); b.Property(x => x.Photo).HasMaxLength(260);
    }
}
public class ServiceConfig : IEntityTypeConfiguration<ServiceItem>
{
    public void Configure(EntityTypeBuilder<ServiceItem> b)
    {
        b.ToTable("Services"); b.Property(x => x.Title).HasMaxLength(100); b.Property(x => x.Summary).HasMaxLength(300);
        b.Property(x => x.Details).HasMaxLength(3000); b.Property(x => x.Icon).HasMaxLength(20); b.Property(x => x.Photo).HasMaxLength(260);
    }
}
public class TeamConfig : IEntityTypeConfiguration<TeamMember>
{
    public void Configure(EntityTypeBuilder<TeamMember> b)
    {
        b.ToTable("TeamMembers"); b.Property(x => x.Name).HasMaxLength(100); b.Property(x => x.Role).HasMaxLength(100);
        b.Property(x => x.Bio).HasMaxLength(600); b.Property(x => x.Photo).HasMaxLength(260);
    }
}
public class ContentConfig : IEntityTypeConfiguration<ContentItem>
{
    public void Configure(EntityTypeBuilder<ContentItem> b) { b.ToTable("SiteContent"); b.HasKey(x => x.Key); b.Property(x => x.Key).HasMaxLength(60); b.Property(x => x.Value).HasMaxLength(4000); }
}
public class MediaConfig : IEntityTypeConfiguration<MediaAsset>
{
    public void Configure(EntityTypeBuilder<MediaAsset> b) { b.ToTable("MediaAssets"); b.Property(x => x.Url).HasMaxLength(260); b.HasIndex(x => x.Url).IsUnique(); b.Property(x => x.OriginalName).HasMaxLength(200); }
}
public class EnquiryConfig : IEntityTypeConfiguration<Enquiry>
{
    public void Configure(EntityTypeBuilder<Enquiry> b)
    {
        b.ToTable("Enquiries"); b.HasIndex(x => new { x.Status, x.CreatedAt });
        b.Property(x => x.Name).HasMaxLength(100); b.Property(x => x.Phone).HasMaxLength(24); b.Property(x => x.Email).HasMaxLength(200);
        b.Property(x => x.Destination).HasMaxLength(120); b.Property(x => x.TravelMonth).HasMaxLength(30); b.Property(x => x.Travellers).HasMaxLength(30);
        b.Property(x => x.Message).HasMaxLength(2000); b.Property(x => x.Source).HasMaxLength(60); b.Property(x => x.StaffNotes).HasMaxLength(2000);
        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
    }
}
public class AdminUserConfig : IEntityTypeConfiguration<AdminUser>
{
    public void Configure(EntityTypeBuilder<AdminUser> b)
    {
        b.ToTable("AdminUsers"); b.Property(x => x.Username).HasMaxLength(60); b.HasIndex(x => x.Username).IsUnique();
        b.Property(x => x.DisplayName).HasMaxLength(100); b.Property(x => x.PasswordHash).HasMaxLength(500); b.Property(x => x.SecurityStamp).HasMaxLength(64);
    }
}
