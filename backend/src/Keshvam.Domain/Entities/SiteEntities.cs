namespace Keshvam.Domain.Entities;

public class Review : PublishableEntity
{
    public string CustomerName { get; set; } = "";
    public string TripName { get; set; } = "";
    public string Quote { get; set; } = "";
    public string? Photo { get; set; }
}

public class ServiceItem : PublishableEntity
{
    public string Title { get; set; } = "";
    public string Summary { get; set; } = "";
    public string? Details { get; set; }
    /// <summary>Name of a built-in icon: bag, plane, passport, shield, hotel, ship, people, support.</summary>
    public string Icon { get; set; } = "bag";
    public string? Photo { get; set; }
}

public class TeamMember : PublishableEntity
{
    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
    public string? Bio { get; set; }
    public string? Photo { get; set; }
}

/// <summary>One editable text or photo on the website, e.g. "home.line1".</summary>
public class ContentItem
{
    public string Key { get; set; } = "";
    public string Value { get; set; } = "";
    public DateTime UpdatedAt { get; set; }
}

public class MediaAsset : BaseEntity
{
    public string Url { get; set; } = "";
    public string OriginalName { get; set; } = "";
    public int Width { get; set; }
    public int Height { get; set; }
    public long Bytes { get; set; }
}

public class Enquiry : BaseEntity
{
    public string Name { get; set; } = "";
    public string Phone { get; set; } = "";
    public string? Email { get; set; }
    public string? Destination { get; set; }
    public string? TravelMonth { get; set; }
    public string? Travellers { get; set; }
    public string? Message { get; set; }
    /// <summary>Page the form was sent from.</summary>
    public string Source { get; set; } = "";
    public EnquiryStatus Status { get; set; } = EnquiryStatus.New;
    public string? StaffNotes { get; set; }
}

public class AdminUser : BaseEntity
{
    public string Username { get; set; } = "";
    public string DisplayName { get; set; } = "";
    /// <summary>One-way salted hash. The real password is never stored.</summary>
    public string PasswordHash { get; set; } = "";
    /// <summary>Changes whenever access changes, which signs out old sessions.</summary>
    public string SecurityStamp { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public bool MustChangePassword { get; set; }
    public int FailedLogins { get; set; }
    public DateTime? LockedUntil { get; set; }
    public DateTime? LastLoginAt { get; set; }
}
