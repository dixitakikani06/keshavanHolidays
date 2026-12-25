using Keshvam.Application.Enquiries;

namespace Keshvam.Application.Dashboard;

public record NameCount(string Name, int Count);
public record DashboardDto(Dictionary<EnquiryStatus, int> Enquiries, int Last30Days, int PublishedTrips, int HiddenTrips, int Reviews, int TeamMembers,
    List<EnquiryDto> Recent, List<NameCount> TopDestinations);

public class DashboardService(IAppDbContext db)
{
    public async Task<DashboardDto> GetAsync(CancellationToken ct)
    {
        var since = DateTime.UtcNow.AddDays(-30);
        var by = await db.Enquiries.GroupBy(e => e.Status).Select(g => new { g.Key, N = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.N, ct);
        var top = await db.Enquiries.Where(e => e.Destination != null).GroupBy(e => e.Destination!).Select(g => new { g.Key, N = g.Count() })
            .OrderByDescending(x => x.N).ThenBy(x => x.Key).Take(5).ToListAsync(ct);
        return new(Enum.GetValues<EnquiryStatus>().ToDictionary(s => s, s => by.GetValueOrDefault(s)),
            await db.Enquiries.CountAsync(e => e.CreatedAt >= since, ct),
            await db.Trips.CountAsync(t => t.IsPublished, ct), await db.Trips.CountAsync(t => !t.IsPublished, ct),
            await db.Reviews.CountAsync(r => r.IsPublished, ct), await db.Team.CountAsync(t => t.IsPublished, ct),
            (await db.Enquiries.AsNoTracking().OrderByDescending(e => e.Id).Take(6).ToListAsync(ct)).ConvertAll(EnquiryService.Map),
            top.ConvertAll(x => new NameCount(x.Key, x.N)));
    }
}
