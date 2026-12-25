IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [AdminUsers] (
        [Id] int NOT NULL IDENTITY,
        [Username] nvarchar(60) NOT NULL,
        [DisplayName] nvarchar(100) NOT NULL,
        [PasswordHash] nvarchar(500) NOT NULL,
        [SecurityStamp] nvarchar(64) NOT NULL,
        [IsActive] bit NOT NULL,
        [MustChangePassword] bit NOT NULL,
        [FailedLogins] int NOT NULL,
        [LockedUntil] datetime2 NULL,
        [LastLoginAt] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_AdminUsers] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [Enquiries] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(100) NOT NULL,
        [Phone] nvarchar(24) NOT NULL,
        [Email] nvarchar(200) NULL,
        [Destination] nvarchar(120) NULL,
        [TravelMonth] nvarchar(30) NULL,
        [Travellers] nvarchar(30) NULL,
        [Message] nvarchar(2000) NULL,
        [Source] nvarchar(60) NOT NULL,
        [Status] nvarchar(20) NOT NULL,
        [StaffNotes] nvarchar(2000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Enquiries] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [MediaAssets] (
        [Id] int NOT NULL IDENTITY,
        [Url] nvarchar(260) NOT NULL,
        [OriginalName] nvarchar(200) NOT NULL,
        [Width] int NOT NULL,
        [Height] int NOT NULL,
        [Bytes] bigint NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_MediaAssets] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [Reviews] (
        [Id] int NOT NULL IDENTITY,
        [CustomerName] nvarchar(100) NOT NULL,
        [TripName] nvarchar(120) NOT NULL,
        [Quote] nvarchar(1000) NOT NULL,
        [Photo] nvarchar(260) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IsPublished] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Reviews] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [Services] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(100) NOT NULL,
        [Summary] nvarchar(300) NOT NULL,
        [Details] nvarchar(3000) NULL,
        [Icon] nvarchar(20) NOT NULL,
        [Photo] nvarchar(260) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IsPublished] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Services] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [SiteContent] (
        [Key] nvarchar(60) NOT NULL,
        [Value] nvarchar(4000) NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_SiteContent] PRIMARY KEY ([Key])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [TeamMembers] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(100) NOT NULL,
        [Role] nvarchar(100) NOT NULL,
        [Bio] nvarchar(600) NULL,
        [Photo] nvarchar(260) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IsPublished] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_TeamMembers] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [Trips] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(120) NOT NULL,
        [Slug] nvarchar(140) NOT NULL,
        [Type] nvarchar(20) NOT NULL,
        [Summary] nvarchar(200) NOT NULL,
        [Description] nvarchar(4000) NULL,
        [Note] nvarchar(300) NULL,
        [Photo] nvarchar(260) NOT NULL,
        [PhotoFocus] int NOT NULL,
        [Nights] int NULL,
        [StartCity] nvarchar(80) NULL,
        [EndCity] nvarchar(80) NULL,
        [Price] decimal(12,2) NULL,
        [IsFeatured] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IsPublished] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Trips] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Trips_PhotoFocus] CHECK ([PhotoFocus] BETWEEN 0 AND 100),
        CONSTRAINT [CK_Trips_Price] CHECK ([Price] IS NULL OR [Price] >= 0)
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [TripDays] (
        [Id] int NOT NULL IDENTITY,
        [TripId] int NOT NULL,
        [DayNumber] int NOT NULL,
        [Title] nvarchar(150) NOT NULL,
        [Text] nvarchar(1500) NOT NULL,
        CONSTRAINT [PK_TripDays] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_TripDays_Trips_TripId] FOREIGN KEY ([TripId]) REFERENCES [Trips] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [TripInclusions] (
        [Id] int NOT NULL IDENTITY,
        [TripId] int NOT NULL,
        [SortOrder] int NOT NULL,
        [Text] nvarchar(200) NOT NULL,
        [IsIncluded] bit NOT NULL,
        CONSTRAINT [PK_TripInclusions] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_TripInclusions_Trips_TripId] FOREIGN KEY ([TripId]) REFERENCES [Trips] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE TABLE [TripPhotos] (
        [Id] int NOT NULL IDENTITY,
        [TripId] int NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(260) NOT NULL,
        [Alt] nvarchar(200) NOT NULL,
        CONSTRAINT [PK_TripPhotos] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_TripPhotos_Trips_TripId] FOREIGN KEY ([TripId]) REFERENCES [Trips] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_AdminUsers_Username] ON [AdminUsers] ([Username]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Enquiries_Status_CreatedAt] ON [Enquiries] ([Status], [CreatedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_MediaAssets_Url] ON [MediaAssets] ([Url]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Reviews_IsPublished_SortOrder] ON [Reviews] ([IsPublished], [SortOrder]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_TripDays_TripId] ON [TripDays] ([TripId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_TripInclusions_TripId] ON [TripInclusions] ([TripId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_TripPhotos_TripId] ON [TripPhotos] ([TripId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Trips_IsPublished_Type_SortOrder] ON [Trips] ([IsPublished], [Type], [SortOrder]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Trips_Slug] ON [Trips] ([Slug]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261225121307_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261225121307_InitialCreate', N'10.0.16');
END;

COMMIT;
GO

