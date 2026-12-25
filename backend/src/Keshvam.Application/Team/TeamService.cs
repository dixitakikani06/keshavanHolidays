namespace Keshvam.Application.Team;

public record TeamMemberDto(int Id, string Name, string Role, string? Bio, string? Photo, bool IsPublished, int SortOrder);

public class TeamMemberInput
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Required, StringLength(100)] public string Role { get; set; } = "";
    [StringLength(600)] public string? Bio { get; set; }
    [PhotoUrl] public string? Photo { get; set; }
    public bool IsPublished { get; set; } = true;
}

public class TeamService(IAppDbContext db) : CrudService<TeamMember, TeamMemberDto, TeamMemberInput>(db)
{
    protected override string Label => "This team member";
    protected override TeamMemberDto ToDto(TeamMember m) => Map(m);
    public static TeamMemberDto Map(TeamMember m) => new(m.Id, m.Name, m.Role, m.Bio, m.Photo, m.IsPublished, m.SortOrder);
    protected override Task ApplyAsync(TeamMember m, TeamMemberInput i, CancellationToken ct)
    {
        m.Name = i.Name.Trim(); m.Role = i.Role.Trim(); m.Bio = Text.Clean(i.Bio);
        m.Photo = Text.Clean(i.Photo); m.IsPublished = i.IsPublished;
        return Task.CompletedTask;
    }
}
