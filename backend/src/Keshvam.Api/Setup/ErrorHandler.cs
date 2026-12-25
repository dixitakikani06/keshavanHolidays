using Keshvam.Application.Common;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Keshvam.Api.Setup;

/// <summary>Turns known problems into clear messages and hides the details of unknown ones.</summary>
public class ErrorHandler(ILogger<ErrorHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            NotFoundException => (404, ex.Message),
            RuleException => (409, ex.Message),
            DbUpdateConcurrencyException => (409, "Someone else changed this at the same time. Reload and try again."),
            DbUpdateException { InnerException: SqlException { Number: 2601 or 2627 } } => (409, "Something with the same name already exists."),
            BadHttpRequestException b => (b.StatusCode, b.StatusCode == 413 ? "That photo is over 12 MB. Choose a smaller one." : "The request could not be read."),
            _ => (500, "Something went wrong on our side. Please try again.")
        };
        if (status == 500) log.LogError(ex, "Unhandled error on {Path}", http.Request.Path);
        http.Response.StatusCode = status;
        await http.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = title }, ct);
        return true;
    }
}
