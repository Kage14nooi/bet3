# VFL season archive

The collector stores one row per match in Neon PostgreSQL. It records the
Madagascar calendar day, UTC round start, season and round identifiers, opening
and latest 1X2 odds, and the final score when Bet261 publishes it. Repeated runs
upsert the same match instead of creating duplicate rows.

## GitHub Actions setup

1. Create a Neon database from the Vercel Marketplace and connect it to the app.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
3. Add a repository secret named `DATABASE_URL` using the pooled Neon connection
   string. Do not put this value in source code or commit it to the repository.
4. Push this workflow to the repository's default branch.

The workflow runs every five minutes and can also be started manually from the
GitHub Actions tab. It creates the tables on its first run, marks seasons
complete only after all expected scores are present, and retains up to 60 days
of match rows. If the database approaches 430 MiB, it reduces retention to 30
and then 14 days. The job reports the current database size in its run log.

GitHub scheduled runs are best-effort and can be delayed. The dashboard's
40-second refresh remains separate and only updates the open browser view; it
does not create additional database rows.