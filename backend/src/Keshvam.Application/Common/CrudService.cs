namespace Keshvam.Application.Common;

/// <summary>Shared list, add, edit, delete and reorder logic for all publishable content.</summary>
public abstract class CrudService<TEntity, TDto, TInput>(IAppDbContext db)
    where TEntity : PublishableEntity, new()
{
    protected readonly IAppDbContext Db = db;
    protected abstract string Label { get; }
    protected abstract TDto ToDto(TEntity e);
    protected abstract Task ApplyAsync(TEntity e, TInput input, CancellationToken ct);
    protected virtual IQueryable<TEntity> Query() => Db.Set<TEntity>();

    public async Task<List<TDto>> ListAsync(CancellationToken ct) =>
        (await Query().AsNoTracking().OrderBy(x => x.SortOrder).ThenBy(x => x.Id).ToListAsync(ct)).ConvertAll(ToDto);

    public async Task<TDto> GetAsync(int id, CancellationToken ct) => ToDto(await FindAsync(id, ct));

    public async Task<TDto> CreateAsync(TInput input, CancellationToken ct)
    {
        var e = new TEntity { SortOrder = (await Db.Set<TEntity>().MaxAsync(x => (int?)x.SortOrder, ct) ?? 0) + 1 };
        await ApplyAsync(e, input, ct);
        Db.Set<TEntity>().Add(e);
        await Db.SaveChangesAsync(ct);
        return ToDto(e);
    }

    public async Task<TDto> UpdateAsync(int id, TInput input, CancellationToken ct)
    {
        var e = await FindAsync(id, ct);
        await ApplyAsync(e, input, ct);
        await Db.SaveChangesAsync(ct);
        return ToDto(e);
    }

    public async Task DeleteAsync(int id, CancellationToken ct)
    {
        Db.Set<TEntity>().Remove(await FindAsync(id, ct));
        await Db.SaveChangesAsync(ct);
    }

    /// <summary>Saves a new order. Items not in the list keep their place after it.</summary>
    public async Task ReorderAsync(IReadOnlyList<int> ids, CancellationToken ct)
    {
        var all = await Db.Set<TEntity>().OrderBy(x => x.SortOrder).ThenBy(x => x.Id).ToListAsync(ct);
        var place = ids.Distinct().Select((id, i) => (id, i)).ToDictionary(x => x.id, x => x.i);
        var n = 1;
        foreach (var e in all.OrderBy(x => place.GetValueOrDefault(x.Id, int.MaxValue))) e.SortOrder = n++;
        await Db.SaveChangesAsync(ct);
    }

    private async Task<TEntity> FindAsync(int id, CancellationToken ct) =>
        await Query().FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(Label);
}
