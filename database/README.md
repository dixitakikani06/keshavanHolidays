# Database

SQL Server, named `KeshvamHolidays`. The API creates the tables and the starting content the first time it runs, so normally there is nothing to do here.

## Connection string

It lives in `backend/src/Keshvam.Api/appsettings.json` under `ConnectionStrings:Default`. The default uses LocalDB, which comes with Visual Studio:

    Server=(localdb)\MSSQLLocalDB;Database=KeshvamHolidays;Trusted_Connection=True;TrustServerCertificate=True

Other common forms:

| Where | Connection string |
|---|---|
| SQL Server Express | `Server=.\SQLEXPRESS;Database=KeshvamHolidays;Trusted_Connection=True;TrustServerCertificate=True` |
| Hosted SQL Server | `Server=your-server;Database=KeshvamHolidays;User Id=your-user;Password=your-password;Encrypt=True` |

On a live server, do not write the password in the file. Set it as an environment variable instead; it replaces the value in the file:

    ConnectionStrings__Default = Server=...;Database=...;User Id=...;Password=...

## Tables

| Table | Holds |
|---|---|
| `Trips` | Every trip. `Type` is `International`, `India` or `Custom` |
| `TripDays`, `TripInclusions`, `TripPhotos` | Parts of a trip. Removed together with it |
| `Reviews`, `Services`, `TeamMembers` | Lists shown on the site, with an order and a show/hide switch |
| `SiteContent` | Titles, texts, page photos and contact details, one row per field |
| `MediaAssets` | The photo library. The picture files are in the `uploads` folder |
| `Enquiries` | Forms sent by visitors, with status and staff notes |
| `AdminUsers` | Logins. Only a one-way hash of each password is stored |

## If the host does not let the app create tables

Create an empty database, run `schema.sql` on it, and set `Database__MigrateOnStart=false`. The script is safe to run again. The starting content is still added on the first run.

## After changing an entity

From the `backend` folder:

    dotnet ef migrations add DescribeTheChange -p src/Keshvam.Infrastructure -s src/Keshvam.Api -o Persistence/Migrations
    dotnet ef migrations script --idempotent -p src/Keshvam.Infrastructure -s src/Keshvam.Api -o ../database/schema.sql

## Backup

Back up the database and the `uploads` folder together. One without the other loses the photos.
