namespace Keshvam.Application.Users;

public record UserDto(int Id, string Username, string DisplayName, bool IsActive, bool MustChangePassword, DateTime? LastLoginAt);

public class NewUserInput
{
    [Required, RegularExpression(@"^[A-Za-z0-9._@-]{3,60}$", ErrorMessage = "Use 3 to 60 letters, numbers, dots or dashes.")] public string Username { get; set; } = "";
    [Required, StringLength(100)] public string DisplayName { get; set; } = "";
    [Required, StringLength(128, MinimumLength = 10, ErrorMessage = "Use at least 10 characters.")] public string Password { get; set; } = "";
}
public class UserUpdateInput
{
    [Required, StringLength(100)] public string DisplayName { get; set; } = "";
    public bool IsActive { get; set; }
}
public class ResetPasswordInput
{
    [Required, StringLength(128, MinimumLength = 10, ErrorMessage = "Use at least 10 characters.")] public string Password { get; set; } = "";
}
public class ChangePasswordInput
{
    [Required, StringLength(128)] public string CurrentPassword { get; set; } = "";
    [Required, StringLength(128, MinimumLength = 10, ErrorMessage = "Use at least 10 characters.")] public string NewPassword { get; set; } = "";
}
public class LoginInput
{
    [Required, StringLength(60)] public string Username { get; set; } = "";
    [Required, StringLength(128)] public string Password { get; set; } = "";
}

public class UserService(IAppDbContext db, IPasswordService passwords)
{
    private const int MaxFailures = 5;
    private static readonly TimeSpan LockTime = TimeSpan.FromMinutes(15);
    private static readonly string[] Weak = ["password", "keshvam", "12345", "qwerty", "admin"];
    private static UserDto Map(AdminUser u) => new(u.Id, u.Username, u.DisplayName, u.IsActive, u.MustChangePassword, u.LastLoginAt);
    public static string NewStamp() => Guid.NewGuid().ToString("N");

    /// <summary>Returns the user, or null for any failed login. The reason is never revealed.</summary>
    public async Task<AdminUser?> LoginAsync(LoginInput i, CancellationToken ct)
    {
        var u = await db.AdminUsers.FirstOrDefaultAsync(x => x.Username == i.Username.Trim(), ct);
        if (u is null) { passwords.Hash(i.Password); return null; } // same work either way, so timing reveals nothing
        var locked = u.LockedUntil > DateTime.UtcNow;
        var ok = passwords.Verify(u.PasswordHash, i.Password);
        if (locked || !u.IsActive) return null;
        if (!ok)
        {
            if (++u.FailedLogins >= MaxFailures) { u.LockedUntil = DateTime.UtcNow + LockTime; u.FailedLogins = 0; }
            await db.SaveChangesAsync(ct);
            return null;
        }
        u.FailedLogins = 0; u.LockedUntil = null; u.LastLoginAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return u;
    }

    public Task<bool> SessionValidAsync(int id, string stamp, CancellationToken ct) =>
        db.AdminUsers.AnyAsync(u => u.Id == id && u.IsActive && u.SecurityStamp == stamp, ct);

    public async Task<List<UserDto>> ListAsync(CancellationToken ct) =>
        (await db.AdminUsers.AsNoTracking().OrderBy(u => u.Username).ToListAsync(ct)).ConvertAll(Map);

    public async Task<UserDto> CreateAsync(NewUserInput i, CancellationToken ct)
    {
        CheckStrength(i.Password, i.Username);
        if (await db.AdminUsers.AnyAsync(u => u.Username == i.Username, ct)) throw new RuleException("That username is already taken.");
        var u = new AdminUser { Username = i.Username, DisplayName = i.DisplayName.Trim(), PasswordHash = passwords.Hash(i.Password), SecurityStamp = NewStamp(), MustChangePassword = true };
        db.AdminUsers.Add(u);
        await db.SaveChangesAsync(ct);
        return Map(u);
    }

    public async Task<UserDto> UpdateAsync(int id, UserUpdateInput i, int me, CancellationToken ct)
    {
        var u = await FindAsync(id, ct);
        if (id == me && !i.IsActive) throw new RuleException("You cannot switch off your own login.");
        if (u.IsActive != i.IsActive) u.SecurityStamp = NewStamp();
        u.DisplayName = i.DisplayName.Trim(); u.IsActive = i.IsActive;
        await db.SaveChangesAsync(ct);
        return Map(u);
    }

    public async Task ResetPasswordAsync(int id, ResetPasswordInput i, int me, CancellationToken ct)
    {
        if (id == me) throw new RuleException("Use \"Change my password\" for your own login.");
        var u = await FindAsync(id, ct);
        CheckStrength(i.Password, u.Username);
        SetPassword(u, i.Password, mustChange: true);
        await db.SaveChangesAsync(ct);
    }

    public async Task<AdminUser> ChangeOwnPasswordAsync(int me, ChangePasswordInput i, CancellationToken ct)
    {
        var u = await FindAsync(me, ct);
        if (!passwords.Verify(u.PasswordHash, i.CurrentPassword)) throw new RuleException("Your current password is not right.");
        if (i.CurrentPassword == i.NewPassword) throw new RuleException("Choose a password you have not used here before.");
        CheckStrength(i.NewPassword, u.Username);
        SetPassword(u, i.NewPassword, mustChange: false);
        await db.SaveChangesAsync(ct);
        return u;
    }

    public async Task DeleteAsync(int id, int me, CancellationToken ct)
    {
        if (id == me) throw new RuleException("You cannot delete your own login.");
        db.AdminUsers.Remove(await FindAsync(id, ct));
        await db.SaveChangesAsync(ct);
    }

    private void SetPassword(AdminUser u, string password, bool mustChange)
    {
        u.PasswordHash = passwords.Hash(password); u.SecurityStamp = NewStamp();
        u.MustChangePassword = mustChange; u.FailedLogins = 0; u.LockedUntil = null;
    }

    private static void CheckStrength(string password, string username)
    {
        if (password.Contains(username, StringComparison.OrdinalIgnoreCase) || Weak.Any(w => password.Contains(w, StringComparison.OrdinalIgnoreCase)) || password.Distinct().Count() < 5)
            throw new RuleException("That password is too easy to guess. Try a few unrelated words.");
    }

    private async Task<AdminUser> FindAsync(int id, CancellationToken ct) =>
        await db.AdminUsers.FindAsync([id], ct) ?? throw new NotFoundException("This user");
}
