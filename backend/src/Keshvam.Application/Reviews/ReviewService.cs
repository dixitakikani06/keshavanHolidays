namespace Keshvam.Application.Reviews;

public record ReviewDto(int Id, string CustomerName, string TripName, string Quote, string? Photo, bool IsPublished, int SortOrder);

public class ReviewInput
{
    [Required, StringLength(100)] public string CustomerName { get; set; } = "";
    [Required, StringLength(120)] public string TripName { get; set; } = "";
    [Required, StringLength(1000)] public string Quote { get; set; } = "";
    [PhotoUrl] public string? Photo { get; set; }
    public bool IsPublished { get; set; } = true;
}

public class ReviewService(IAppDbContext db) : CrudService<Review, ReviewDto, ReviewInput>(db)
{
    protected override string Label => "This review";
    protected override ReviewDto ToDto(Review r) => Map(r);
    public static ReviewDto Map(Review r) => new(r.Id, r.CustomerName, r.TripName, r.Quote, r.Photo, r.IsPublished, r.SortOrder);
    protected override Task ApplyAsync(Review r, ReviewInput i, CancellationToken ct)
    {
        r.CustomerName = i.CustomerName.Trim(); r.TripName = i.TripName.Trim(); r.Quote = i.Quote.Trim();
        r.Photo = Text.Clean(i.Photo); r.IsPublished = i.IsPublished;
        return Task.CompletedTask;
    }
}
