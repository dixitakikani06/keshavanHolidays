namespace Keshvam.Application.Services;

public record ServiceDto(int Id, string Title, string Summary, string? Details, string Icon, string? Photo, bool IsPublished, int SortOrder);

public class ServiceInput
{
    [Required, StringLength(100)] public string Title { get; set; } = "";
    [Required, StringLength(300)] public string Summary { get; set; } = "";
    [StringLength(3000)] public string? Details { get; set; }
    [Required, RegularExpression("^(bag|plane|passport|shield|hotel|ship|people|support)$")] public string Icon { get; set; } = "bag";
    [PhotoUrl] public string? Photo { get; set; }
    public bool IsPublished { get; set; } = true;
}

public class ServiceItemService(IAppDbContext db) : CrudService<ServiceItem, ServiceDto, ServiceInput>(db)
{
    protected override string Label => "This service";
    protected override ServiceDto ToDto(ServiceItem s) => Map(s);
    public static ServiceDto Map(ServiceItem s) => new(s.Id, s.Title, s.Summary, s.Details, s.Icon, s.Photo, s.IsPublished, s.SortOrder);
    protected override Task ApplyAsync(ServiceItem s, ServiceInput i, CancellationToken ct)
    {
        s.Title = i.Title.Trim(); s.Summary = i.Summary.Trim(); s.Details = Text.Clean(i.Details);
        s.Icon = i.Icon; s.Photo = Text.Clean(i.Photo); s.IsPublished = i.IsPublished;
        return Task.CompletedTask;
    }
}
