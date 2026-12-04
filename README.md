# Cowos

Website + booking app platform for coworking spaces, by SSPL.

- Status: [docs/STATUS.md](docs/STATUS.md) (live page: https://claude.ai/artifact/NTGMr7bZKGHE7FwpqQQJ4m)
- Requirements: [docs/requirements](docs/requirements/README.md)
- Picking this up? Start with the [handoff notes](docs/HANDOFF.md)

## Run it locally

You need Docker Desktop (running), the .NET 10 SDK, Node 22 or later and pnpm. The commands are for PowerShell and start from the repository root.

### One-time setup

1. Create the database. The passwords here are for local development only.

   ```powershell
   docker run -d --name cowos-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cowos -p 5432:5432 -v cowos-db:/var/lib/postgresql/data postgres:17-alpine
   ```

2. Create the log server, [Seq](https://datalust.co/seq). Running it accepts the Datalust licence agreement (`ACCEPT_EULA`); the free licence is for one person, on their own machine. Sign-in is off here because only your machine can reach it.

   ```powershell
   docker run -d --name cowos-seq -e ACCEPT_EULA=Y -e SEQ_FIRSTRUN_NOAUTHENTICATION=True -p 127.0.0.1:5341:80 -v cowos-seq:/data datalust/seq:2026.2.17775
   ```

3. Create the tables. Wait a few seconds after step 1, and run this again whenever new migrations arrive.

   ```powershell
   cd api
   $env:ConnectionStrings__CowosOwner = "Host=localhost;Port=5432;Database=cowos;Username=postgres;Password=postgres"
   $env:Cowos__AppRolePassword = "cowos_dev_only"
   dotnet run --project src/Cowos.Api -- migrate
   cd ..
   ```

4. Install the web packages.

   ```powershell
   cd web
   pnpm install
   cd ..
   ```

### Every day

Start the database and the log server with `docker start cowos-db cowos-seq`, then run each of these in its own terminal:

| Terminal | Folder | Commands |
|----------|--------|----------|
| API | `api` | `dotnet run --project src/Cowos.Api` |
| Background worker | `api` | `dotnet run --project src/Cowos.Worker` |
| Four web apps | `web` | `pnpm -r --parallel --filter "./apps/*" run dev` |
| Website renderer | `web` | `$env:SEQ_URL = "http://localhost:5341"`, `pnpm --filter @cowos/renderer build`, then `pnpm --filter @cowos/renderer start` |

Press `Ctrl+C` to stop each one, and run `docker stop cowos-db cowos-seq` to stop the database and the log server.

| App | Address |
|-----|---------|
| Tenant Admin | http://localhost:5173/admin/ |
| Booking app | http://localhost:5174/book/ |
| Super Admin | http://localhost:5175/ops/ |
| Marketing site | http://localhost:5176/ |
| Renderer preview | http://localhost:5180/preview/loft (or `metro`) |
| API health | http://localhost:5080/readyz |
| API description | http://localhost:5080/api/openapi/v1.json |
| Worker health | http://localhost:5081/readyz |
| Logs (Seq) | http://localhost:5341 |

The API and worker send their logs to Seq without any setting in development. If Seq isn't running, they still print to the terminal.

The apps are still skeleton screens: there is no sign-up or sign-in page and no sample account yet.

If PowerShell doesn't recognise `pnpm`, run `$env:Path = "$env:APPDATA\npm;" + $env:Path` in that terminal first.

The checks to run before a commit are in [CLAUDE.md](CLAUDE.md#checks-before-a-commit).
