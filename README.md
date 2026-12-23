<div align="center">
    <a href="https://hermes.fractum.nl">
        <img src="public/logo.png" alt="Logo" width="80" height="80">
    </a>
    <h1>Hermes</h1>
    <p><i>Shopping list and expenses tracker</i></p>
</div>

<!-- TOC -->
<details>
    <summary>Table of Contents</summary>
    <ol>
        <li>
          <a href="#features">Features</a>
        </li>
        <li>
          <a href="#technologies">Technologies</a>
          <ul>
            <li><a href="#language">Language</a></li>
            <li><a href="#framework">Framework</a></li>
            <li><a href="#styling--components">Styling & Components</a></li>
            <li><a href="#database">Database</a></li>
            <li><a href="#hosted-on">Hosted on</a></li>
          </ul>
        </li>
        <li><a href="#development">Development</a></li>
        <li><a href="#deployment">Deployment</a></li>
        <li>
          <a href="#screenshots">Screenshots</a>
          <ul>
            <li><a href="#workspaces">Workspaces</a></li>
            <li><a href="#workspace-overview">Workspace overview</a></li>
            <li><a href="#lists">Lists</a></li>
            <li><a href="#invites">Invites</a></li>
            <li><a href="#profile">Profile</a></li>
            <li><a href="#view-transitions">View transitions</a></li>
          </ul>
        </li>
      </ol>
</details>
<!-- TOC -->

## About the project

Hermes is a shopping list app that allows you to create different workspaces for different households. You can then
create multiple lists inside these workspaces. This allows you to have a list for your weekly groceries, and a list for
your monthly groceries, for example.

It was created as a successor to my [other shopping list app](https://github.com/robinheidenis/shoppinglist), which in
turn is a successor for the first ever real project I did together with my brother.

My goal for the project is to create a fully functional, production-ready app that I can use in my daily life.
I also wanted to focus on the UX of the app, which is why I spent a lot of time on user flows and little niceties within
the app.

## Features

- [x] Different workspaces for different households
- [x] Multiple lists per workspace
- [x] Join workspaces with an invite code
- [x] Loyalty cards
- [x] Dark mode
- [x] Swipe to check and delete items
- [x] Cutting edge new features (View transitions)
- [x] Expenses tracker
- [ ] Bugs (hopefully)

## Technologies

The project uses the following technologies:

#### Language:

[![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)

#### Framework:

[![TanStack Start](https://img.shields.io/badge/TanStack%20Start-%23000.svg?style=for-the-badge&logo=tanstack&logoColor=white)](https://tanstack.com/start) <br />
[![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)](https://react.dev)

#### Styling & Components:

[![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com) <br/>
[![Mantine](https://img.shields.io/badge/mantine-%23339AF0.svg?style=for-the-badge&logo=mantine&logoColor=white)](https://mantine.dev)

#### Database:

[![SQLite](https://img.shields.io/badge/SQLite-%23003B57.svg?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org) <br />
[![Drizzle](https://img.shields.io/badge/Drizzle%20(ORM)-%23000.svg?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE2MCIgdmlld0JveD0iMCAwIDE2MCAxNjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjkuNjMxMzkiIGhlaWdodD0iNDAuODUxNiIgcng9IjQuODE1NyIgdHJhbnNmb3JtPSJtYXRyaXgoMC44NzMwMjggMC40ODc2NyAtMC40OTcyMTIgMC44Njc2MjkgNDMuNDgwNSA2Ny4zMDM3KSIgZmlsbD0id2hpdGUiPjwvcmVjdD48cmVjdCB3aWR0aD0iOS42MzEzOSIgaGVpZ2h0PSI0MC44NTE2IiByeD0iNC44MTU3IiB0cmFuc2Zvcm09Im1hdHJpeCgwLjg3MzAyOCAwLjQ4NzY3IC0wLjQ5NzIxMiAwLjg2NzYyOSA3Ni45Mzk1IDQ2LjUzNDIpIiBmaWxsPSJ3aGl0ZSI+PC9yZWN0PjxyZWN0IHdpZHRoPSI5LjYzMTM5IiBoZWlnaHQ9IjQwLjg1MTYiIHJ4PSI0LjgxNTciIHRyYW5zZm9ybT0ibWF0cml4KDAuODczMDI4IDAuNDg3NjcgLTAuNDk3MjEyIDAuODY3NjI5IDEyOC40MjQgNDYuNTM1MikiIGZpbGw9IndoaXRlIj48L3JlY3Q+PHJlY3Qgd2lkdGg9IjkuNjMxMzkiIGhlaWdodD0iNDAuODUxNiIgcng9IjQuODE1NyIgdHJhbnNmb3JtPSJtYXRyaXgoMC44NzMwMjggMC40ODc2NyAtMC40OTcyMTIgMC44Njc2MjkgOTQuOTU3IDY3LjMwMzcpIiBmaWxsPSJ3aGl0ZSI+PC9yZWN0Pjwvc3ZnPg==)](https://orm.drizzle.team/)

#### Hosted On:

[![Docker](https://img.shields.io/badge/Docker-%232496ED.svg?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)

## Development

You need [pnpm](https://pnpm.io) 11 or newer. It downloads the right Node version by itself.

```sh
pnpm install
pnpm dev
```

The app runs on http://localhost:3000 and creates its database in `data/hermes.db`. Settings are optional during
development. Copy `.env.example` to `.env` if you want to change them.

After changing `src/server/schema.server.ts`, run `pnpm db:generate`. Migrations run when the server starts.

## Deployment

On the server:

```sh
git clone https://github.com/RobinHeidenis/hermes.git && cd hermes
cp .env.example .env   # set APP_URL to the public https address
mkdir data
docker compose up -d
```

This downloads the image that GitHub Actions publishes on every push to `main`. To build it on the server instead, run
`docker compose up -d --build`.

The container listens on `127.0.0.1:3000` and expects a reverse proxy in front of it that handles HTTPS. If the proxy
runs in Docker too, put both in the same network and point it at `hermes:3000`.

The app runs as user 1000, which must be able to write to `data`. If that folder belongs to another user, run
`sudo chown -R 1000:1000 data`.

Failed logins and signups are limited per IP address, which the app reads from the `X-Forwarded-For` header. Caddy sets
that header by default. With another proxy, make sure it does too. Don't expose the port directly, because then anyone
can fake the header.

To update, run `docker compose pull && docker compose up -d`. To go back to an older version, set the image in
`compose.yaml` to a commit tag such as `ghcr.io/robinheidenis/hermes:sha-1a2b3c4`. If the update changed the database,
also restore a backup from before it.

### Backups

Everything is in `data/hermes.db`. Don't copy that file while the app is running, use the backup command:

```sh
docker compose exec -T hermes node backup.mjs
```

It writes `data/backups/hermes-<date>.db` and keeps the last 14. Run it from cron every night, and copy the folder to
another machine. To restore, stop the container, delete `data/hermes.db-wal` and `data/hermes.db-shm`, put the backup
in place as `data/hermes.db`, and start the container again.

### Moving over from the Postgres version

Run this on any machine with the repository and pnpm. It only reads from the old database.

```sh
pnpm install
DATABASE_URL='postgresql://...' pnpm db:import
```

This creates `data/hermes.db`. Copy it to the `data` folder on the server before the first start. Anything changed in
the old app after the import isn't copied, so point the domain at the new server right after. Passwords, Discord
accounts and logged in sessions keep working.

## Screenshots

### Workspaces

![workspaces.png](screenshots/workspaces.png)

You can have different workspaces for different households. There is a clear distinction between workspaces you own and
workspaces you are a member of.

### Workspace overview

![workspace-overview.png](screenshots/workspace-overview.png)

Inside your workspace you can see all of your lists. You can also see your loyalty cards and the members of the
workspace.

![workspace-settings.png](screenshots/workspace-settings.png)

Clicking on the gear icon in the top right opens the workspace settings modal. This is one I'm particularly proud of. It
allows you to change the workspace name, delete it, set a default list, kick collaborators, and copy, delete, and
refresh the invite code.

### Lists

![list.png](screenshots/list.png)

On the list page you can make your shopping list. Items can be added through the FAB (floating action button). This
opens a modal where you can enter the name, price, amount, and URL of the item. URL's can be used to clarify which type
of cookies you mean specifically.

![swipe-actions.gif](screenshots/swipe-actions.gif)

Items can be checked off by swiping. The same thing goes for unchecking and deleting items.

![loyalty-card.gif](screenshots/loyalty-card.gif)

> Featuring mobile-like animations!

The loyalty card button is used to show your default loyalty card for this list. This is useful when you're in the
store, since you don't have to switch to a different app to scan your loyalty card.
The modal can be closed using the browser's (or your phone's) back button (Which took me a whole night to get working
properly).

![list-menu.png](screenshots/list-menu.png)

The list menu can be opened by clicking the three dots in the top right. This menu allows you to access the list
settings, delete checked items, and delete all items.

It also allows you to turn on Reordering mode.
![reordering.gif](screenshots/reordering.gif)

### Invites

![invite.png](screenshots/invite.png)

Invites allow other users to join your workspace. The code / link can be found in the workspace settings modal.
Users that click your link are treated with the above screen. Clicking `Accept invite` adds them to the workspace, and
redirects them to the workspace overview.

### Profile

![profile.png](screenshots/profile.png)

Finally, we have the profile page. This page shows your name, email, and profile picture.
It allows you to change your username (if you've logged in with Discord), and your email (if you signed up with
email/password).

### View transitions

![view-transitions.gif](screenshots/view-transitions.gif)

Hermes uses a brand-new API called view transitions to make page transitions look better. It animates a fade from the
previous page to the next page, and animates the movement of certain elements like the workspace title.

> [!Note]
> This currently only works in Google Chrome (and Chromium based browsers like Edge), and not in Firefox.