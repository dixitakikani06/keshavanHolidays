using Microsoft.AspNetCore.Identity;

namespace Keshvam.Infrastructure.Security;

/// <summary>PBKDF2 with a random salt per password (ASP.NET Core Identity format).</summary>
public class PasswordService : IPasswordService
{
    private static readonly AdminUser Nobody = new();
    private readonly PasswordHasher<AdminUser> _hasher = new();
    public string Hash(string password) => _hasher.HashPassword(Nobody, password);
    public bool Verify(string hash, string password) => _hasher.VerifyHashedPassword(Nobody, hash, password) != PasswordVerificationResult.Failed;
}
