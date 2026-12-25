namespace Keshvam.Application.Enquiries;

public record EnquiryDto(int Id, string Name, string Phone, string? Email, string? Destination, string? TravelMonth, string? Travellers,
    string? Message, string Source, EnquiryStatus Status, string? StaffNotes, DateTime CreatedAt);

public record PagedResult<T>(List<T> Items, int Total, int Page, int PageSize);

public class EnquiryInput
{
    [Required(ErrorMessage = "Please enter your name."), StringLength(100)] public string Name { get; set; } = "";
    [Required, RegularExpression(@"^(?=(?:\D*\d){10,15}\D*$)[\d\s+()\-]{10,24}$", ErrorMessage = "Enter a number with at least 10 digits.")] public string Phone { get; set; } = "";
    [StringLength(200), RegularExpression(@"^(\S+@\S+\.\S+)?$", ErrorMessage = "That email address looks incomplete.")] public string? Email { get; set; }
    [StringLength(120)] public string? Destination { get; set; }
    [StringLength(30)] public string? TravelMonth { get; set; }
    [StringLength(30)] public string? Travellers { get; set; }
    [StringLength(2000)] public string? Message { get; set; }
    [StringLength(60)] public string? Source { get; set; }
    /// <summary>Hidden field. People never see it, so anything here is a robot.</summary>
    [StringLength(200)] public string? Website { get; set; }
}

public class EnquiryUpdate
{
    [Required, EnumDataType(typeof(EnquiryStatus))] public EnquiryStatus? Status { get; set; }
    [StringLength(2000)] public string? StaffNotes { get; set; }
}

public class EnquiryService(IAppDbContext db)
{
    public static EnquiryDto Map(Enquiry e) => new(e.Id, e.Name, e.Phone, e.Email, e.Destination, e.TravelMonth, e.Travellers, e.Message, e.Source, e.Status, e.StaffNotes, e.CreatedAt);

    public async Task SubmitAsync(EnquiryInput i, CancellationToken ct)
    {
        if (!string.IsNullOrEmpty(i.Website)) return;
        db.Enquiries.Add(new Enquiry
        {
            Name = i.Name.Trim(), Phone = i.Phone.Trim(), Email = Text.Clean(i.Email), Destination = Text.Clean(i.Destination),
            TravelMonth = Text.Clean(i.TravelMonth), Travellers = Text.Clean(i.Travellers), Message = Text.Clean(i.Message), Source = Text.Clean(i.Source) ?? "Website"
        });
        await db.SaveChangesAsync(ct);
    }

    public async Task<PagedResult<EnquiryDto>> ListAsync(EnquiryStatus? status, string? search, int page, CancellationToken ct)
    {
        const int size = 20;
        page = Math.Clamp(page, 1, 100000);
        var q = db.Enquiries.AsNoTracking();
        if (status is not null) q = q.Where(e => e.Status == status);
        if (Text.Clean(search) is { } s) q = q.Where(e => e.Name.Contains(s) || e.Phone.Contains(s) || e.Email!.Contains(s) || e.Destination!.Contains(s));
        var total = await q.CountAsync(ct);
        var items = await q.OrderByDescending(e => e.Id).Skip((page - 1) * size).Take(size).ToListAsync(ct);
        return new(items.ConvertAll(Map), total, page, size);
    }

    public async Task<EnquiryDto> UpdateAsync(int id, EnquiryUpdate i, CancellationToken ct)
    {
        var e = await db.Enquiries.FindAsync([id], ct) ?? throw new NotFoundException("This enquiry");
        e.Status = i.Status!.Value; e.StaffNotes = Text.Clean(i.StaffNotes);
        await db.SaveChangesAsync(ct);
        return Map(e);
    }

    public async Task DeleteAsync(int id, CancellationToken ct)
    {
        db.Enquiries.Remove(await db.Enquiries.FindAsync([id], ct) ?? throw new NotFoundException("This enquiry"));
        await db.SaveChangesAsync(ct);
    }
}
