namespace Keshvam.Domain.Entities;

public class Trip : PublishableEntity
{
    public string Title { get; set; } = "";
    public string Slug { get; set; } = "";
    public TripType Type { get; set; }
    /// <summary>One line shown under the title on cards.</summary>
    public string Summary { get; set; } = "";
    public string? Description { get; set; }
    /// <summary>Small highlighted notice on the trip page.</summary>
    public string? Note { get; set; }
    public string Photo { get; set; } = "";
    /// <summary>Which part of the photo stays visible when cropped: 0 = left, 100 = right.</summary>
    public int PhotoFocus { get; set; } = 50;
    public int? Nights { get; set; }
    public string? StartCity { get; set; }
    public string? EndCity { get; set; }
    /// <summary>Rupees per person. Empty means "On request".</summary>
    public decimal? Price { get; set; }
    /// <summary>Shown on the home page.</summary>
    public bool IsFeatured { get; set; }

    public List<TripDay> Days { get; set; } = [];
    public List<TripInclusion> Inclusions { get; set; } = [];
    public List<TripPhoto> Photos { get; set; } = [];
}

public class TripDay
{
    public int Id { get; set; }
    public int TripId { get; set; }
    public int DayNumber { get; set; }
    public string Title { get; set; } = "";
    public string Text { get; set; } = "";
}

public class TripInclusion
{
    public int Id { get; set; }
    public int TripId { get; set; }
    public int SortOrder { get; set; }
    public string Text { get; set; } = "";
    /// <summary>False means "not included".</summary>
    public bool IsIncluded { get; set; } = true;
}

public class TripPhoto
{
    public int Id { get; set; }
    public int TripId { get; set; }
    public int SortOrder { get; set; }
    public string Url { get; set; } = "";
    public string Alt { get; set; } = "";
}
