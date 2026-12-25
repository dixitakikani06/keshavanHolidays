namespace Keshvam.Application.Trips;

public record TripDayDto([Required, StringLength(150)] string Title, [StringLength(1500)] string Text);
public record TripInclusionDto([Required, StringLength(200)] string Text, bool IsIncluded);
public record TripPhotoDto([Required, PhotoUrl] string Url, [StringLength(200)] string Alt);

public record TripCardDto(int Id, string Slug, string Title, TripType Type, string Summary, string Photo, int PhotoFocus,
    int? Nights, decimal? Price, bool IsFeatured);

public record TripDto(int Id, string Slug, string Title, TripType Type, string Summary, string? Description, string? Note,
    string Photo, int PhotoFocus, int? Nights, string? StartCity, string? EndCity, decimal? Price, bool IsFeatured,
    bool IsPublished, int SortOrder, List<TripDayDto> Days, List<TripInclusionDto> Inclusions, List<TripPhotoDto> Photos);

public class TripInput
{
    [Required, StringLength(120)] public string Title { get; set; } = "";
    [StringLength(140)] public string? Slug { get; set; }
    [Required, EnumDataType(typeof(TripType))] public TripType? Type { get; set; }
    [Required, StringLength(200)] public string Summary { get; set; } = "";
    [StringLength(4000)] public string? Description { get; set; }
    [StringLength(300)] public string? Note { get; set; }
    [Required(ErrorMessage = "Add a main photo."), PhotoUrl] public string Photo { get; set; } = "";
    [Range(0, 100)] public int PhotoFocus { get; set; } = 50;
    [Range(0, 90)] public int? Nights { get; set; }
    [StringLength(80)] public string? StartCity { get; set; }
    [StringLength(80)] public string? EndCity { get; set; }
    [Range(0, 99999999)] public decimal? Price { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsPublished { get; set; } = true;
    [MaxLength(60)] public List<TripDayDto> Days { get; set; } = [];
    [MaxLength(60)] public List<TripInclusionDto> Inclusions { get; set; } = [];
    [MaxLength(30)] public List<TripPhotoDto> Photos { get; set; } = [];
}

public class TripService(IAppDbContext db) : CrudService<Trip, TripDto, TripInput>(db)
{
    protected override string Label => "This trip";
    protected override IQueryable<Trip> Query() => Db.Trips.Include(t => t.Days).Include(t => t.Inclusions).Include(t => t.Photos);
    protected override TripDto ToDto(Trip t) => Map(t);

    public static TripDto Map(Trip t) => new(t.Id, t.Slug, t.Title, t.Type, t.Summary, t.Description, t.Note, t.Photo, t.PhotoFocus,
        t.Nights, t.StartCity, t.EndCity, t.Price, t.IsFeatured, t.IsPublished, t.SortOrder,
        [.. t.Days.OrderBy(d => d.DayNumber).Select(d => new TripDayDto(d.Title, d.Text))],
        [.. t.Inclusions.OrderBy(i => i.SortOrder).Select(i => new TripInclusionDto(i.Text, i.IsIncluded))],
        [.. t.Photos.OrderBy(p => p.SortOrder).Select(p => new TripPhotoDto(p.Url, p.Alt))]);

    protected override async Task ApplyAsync(Trip t, TripInput i, CancellationToken ct)
    {
        var slug = Text.Slug(string.IsNullOrWhiteSpace(i.Slug) ? i.Title : i.Slug);
        if (slug.Length == 0) throw new RuleException("The title needs at least one letter or number.");
        if (await Db.Trips.AnyAsync(x => x.Slug == slug && x.Id != t.Id, ct))
            throw new RuleException($"Another trip already uses the web address \"{slug}\". Change the title or web address.");

        t.Title = i.Title.Trim(); t.Slug = slug; t.Type = i.Type!.Value; t.Summary = i.Summary.Trim();
        t.Description = Text.Clean(i.Description); t.Note = Text.Clean(i.Note);
        t.Photo = i.Photo; t.PhotoFocus = i.PhotoFocus; t.Nights = i.Nights;
        t.StartCity = Text.Clean(i.StartCity); t.EndCity = Text.Clean(i.EndCity);
        t.Price = i.Price; t.IsFeatured = i.IsFeatured; t.IsPublished = i.IsPublished;

        t.Days.Clear(); t.Inclusions.Clear(); t.Photos.Clear();
        t.Days.AddRange(i.Days.Select((d, n) => new TripDay { DayNumber = n + 1, Title = d.Title.Trim(), Text = d.Text?.Trim() ?? "" }));
        t.Inclusions.AddRange(i.Inclusions.Select((x, n) => new TripInclusion { SortOrder = n, Text = x.Text.Trim(), IsIncluded = x.IsIncluded }));
        t.Photos.AddRange(i.Photos.Select((p, n) => new TripPhoto { SortOrder = n, Url = p.Url, Alt = p.Alt?.Trim() ?? "" }));
    }
}
