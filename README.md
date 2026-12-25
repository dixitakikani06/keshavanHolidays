# Keshvam Holidays website

| Folder | What it is |
|---|---|
| `frontend` | Public website. React, TypeScript, Vite, Three.js |
| `admin` | Private admin. A separate React app |
| `backend` | API. .NET 10, EF Core |
| `database` | SQL script, connection string guide, table list |

The backend is in layers, each depending only on the one below: `Api` (addresses, login, security), `Infrastructure` (SQL Server, photo files, password hashing), `Application` (rules), `Domain` (entities).

## Run it on this computer

Needs .NET 10 SDK, Node 22 or newer, and SQL Server LocalDB.

    .\start-dev.ps1

If Windows blocks the script: `powershell -ExecutionPolicy Bypass -File .\start-dev.ps1`

- Website: http://localhost:5273
- Admin login: http://localhost:5274/keshvam-desk/
- First username and password: `backend/src/Keshvam.Api/App_Data/first-login.txt`, created on the first start. You choose your own password at first login and the file is removed.

## Put it on a server

    .\publish.ps1 -AdminPath choose-your-own-name

This makes one `publish` folder with the website, admin and API together. On Windows hosting, install the .NET 10 Hosting Bundle and point an IIS site at the folder. Then set these on the server:

| Setting | Value |
|---|---|
| `ConnectionStrings__Default` | Your SQL Server, see `database/README.md` |
| `Admin__Path` | The same name you gave `-AdminPath` |

- The site must run on HTTPS. The admin login does not work over plain HTTP.
- The app needs permission to write to `uploads` and `App_Data`.
- Before publishing over an older version, back up `uploads` and `App_Data`. Do not delete them.
- Behind a proxy such as Cloudflare, configure forwarded headers first, or all visitors share one enquiry limit.

## How the admin stays private

The website has no link to it and search engines are told to skip it. That only keeps it out of sight; the login is what protects it. Five wrong passwords pause a login for 15 minutes, and every admin request is checked on the server.

## Make another text or photo editable

Add one line to `backend/src/Keshvam.Application/Content/ContentCatalog.cs`, then use `{...text('your.key')}` in the frontend. It appears in the admin under Pages and photos.

## Tests

    cd backend
    dotnet test tests/Keshvam.Tests

They use their own database, `KeshvamHolidays_Test`, and never touch the site's data.
