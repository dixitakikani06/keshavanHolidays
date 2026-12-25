using Keshvam.Application.Enquiries;
using Keshvam.Application.PublicSite;
using Keshvam.Application.Trips;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Keshvam.Api.Controllers;

[ApiController, Route("api/public")]
public class PublicController(PublicSiteService site, EnquiryService enquiries) : ControllerBase
{
    [HttpGet("site")] public Task<SiteDto> Site(CancellationToken ct) => site.GetAsync(ct);
    [HttpGet("trips/{slug}")] public Task<TripDto> Trip(string slug, CancellationToken ct) => site.TripAsync(slug, ct);

    [HttpPost("enquiries"), EnableRateLimiting("enquiry"), RequestSizeLimit(20_000)]
    public async Task<IActionResult> Enquire(EnquiryInput input, CancellationToken ct) { await enquiries.SubmitAsync(input, ct); return NoContent(); }
}
