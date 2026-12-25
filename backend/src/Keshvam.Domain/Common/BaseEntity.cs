namespace Keshvam.Domain.Common;

/// <summary>Every table has an id and audit dates (UTC).</summary>
public abstract class BaseEntity
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>Content that staff can hide from the website and put in order.</summary>
public abstract class PublishableEntity : BaseEntity
{
    public bool IsPublished { get; set; } = true;
    public int SortOrder { get; set; }
}
