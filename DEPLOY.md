# Putting Dearloom online with Cloudflare (free)

Dearloom now runs on **Cloudflare Workers**. Cloudflare serves the website and has a built-in timer that sends scheduled letters every 5 minutes, even when nobody has the site open. Nothing sleeps, so the first visit is fast too.

You keep your **Turso** database and **Mailjet** email exactly as they are. You no longer need Render or cron-job.org.

It takes about 15 minutes. No card is needed.

> **Keys and tokens never go in chat, in a file you upload, or in GitHub.** They only go into Cloudflare's *Variables and Secrets* page (step 3). If a key has ever been pasted somewhere else, make a new one in Turso, Mailjet or Groq and delete the old one.

---

## 1. Update the code on GitHub

Use the same private `dearloom` repository you made before.

1. Open the repository on github.com, click **Add file → Upload files**.
2. Drag in **everything inside** the new `dearloom` folder (not the folder itself). This adds the new files:
   - `worker.js` (the new server)
   - `wrangler.jsonc` (Cloudflare settings, including the 5-minute timer)
   - `package.json`
   - the updated `public` folder, `README.md`, `DEPLOY.md`, `.gitignore`

   Do **not** upload `.env`, `.dev.vars` or any `.db` file.
3. Click **Commit changes**.

## 2. Connect GitHub to Cloudflare

1. Sign up at **dash.cloudflare.com** (free).
2. In the left menu find **Workers & Pages** (use the search box at the top if you don't see it), then click **Create**.
3. Choose **Import a repository** and **Connect GitHub**. Let Cloudflare see only the `dearloom` repository.
4. Pick `dearloom`. Leave the settings as they are:
   - Project name: `dearloom`
   - Build command: leave empty
   - Deploy command: `npx wrangler deploy`
5. Click **Create and deploy**. After a minute you get an address like `https://dearloom.<your-name>.workers.dev`. Copy it.

From now on, every time you upload changes to GitHub, Cloudflare puts them live by itself.

## 3. Add your settings and secrets

Open the `dearloom` Worker → **Settings → Variables and Secrets** → **Add**. Add each of these. Choose type **Secret** for anything marked 🔒.

| Name | Value |
|---|---|
| `PUBLIC_URL` | the address from step 2, e.g. `https://dearloom.yourname.workers.dev` (no slash at the end) |
| `TURSO_DATABASE_URL` | your Turso database URL (starts with `libsql://`) |
| `TURSO_AUTH_TOKEN` 🔒 | your Turso token |
| `MAILJET_API_KEY` 🔒 | Mailjet API key |
| `MAILJET_SECRET_KEY` 🔒 | Mailjet secret key |
| `SENDER_EMAIL` | the sender address you verified in Mailjet |
| `PEPPER` 🔒 | a long random phrase you make up (30+ characters). It protects passwords. **Set it once and never change it**, or everyone will need new accounts. |
| `GROQ_API_KEY` 🔒 | optional, for AI writing help |
| `TICK_KEY` 🔒 | optional, only if you still want to trigger sends by hand |

Click **Deploy** (or **Save and deploy**) so the settings take effect.

> **Tip:** add `PUBLIC_URL` and `SENDER_EMAIL` as type **Secret** too. Secrets are never touched by GitHub deploys. (The project also sets `keep_vars`, so plain settings are kept from now on, and the site remembers its own address if `PUBLIC_URL` is ever missing.)

## 4. Check it works

1. Visit `https://<your address>/api/health`. You should see `"database":"turso"` and `"email":"ready"`. If either says something else, it tells you which setting is missing.
2. Open the site, make an account, write a short letter and **schedule it to yourself 2 minutes from now**. Close the tab.
3. Within about 5 minutes the email arrives. That proves the timer works with nobody on the site.
4. You can watch the timer in the Worker's **Settings → Trigger Events** (it shows `*/5 * * * *`) and its runs under **Logs**.

## 5. Turn off the old setup

Once step 4 works:
- In **Render**, suspend or delete the old `dearloom` service.
- In **cron-job.org**, delete the job that called `/api/tick`.

Your letters are all still there, because they live in Turso.

---

## About old accounts

Passwords made on the old Render server use a format Cloudflare can't check. Letters are safe, but those accounts need a new password:

- **An old account with no letters:** just **Create account** again with the same email.
- **An old account that has letters:** signing in says the account was made before the move. As the site owner, open your database in the **Turso dashboard → your database → Edit Data / Shell** and run:

  ```sql
  DELETE FROM users WHERE email = 'that@address.com';
  ```

  Then **Create account** with that same email. The letters come back with it, because they're linked to the email.

## Good to know

- **Free limits:** 100,000 requests a day, plenty for personal use. Each request gets 10 ms of computer time; waiting on the database or email doesn't count, and Dearloom is built to stay well under it.
- **Scheduled times:** letters go out within 5 minutes of the time you picked.
- **Big photos:** a letter can be up to about 25 MB per save. If a save fails, use smaller photos.
- **Something wrong?** The Worker's **Logs** tab shows every send and any error message.

## Running it on your own computer

You need Node.js. In the `dearloom` folder:

```
npm install
npx wrangler dev
```

Put your settings in a file called `.dev.vars` (same names as the table above, one `NAME=value` per line). That file stays on your computer; `.gitignore` keeps it out of GitHub. To test the timer, open `http://localhost:8787/__scheduled` while it runs (start it with `npx wrangler dev --test-scheduled`).



## Changing the code later

The readable code lives in `src/js` and `src/css`. The files in `public/js` and `public/css` are generated, so don't edit them by hand.
1. Edit files in `src/`.
2. Run `npm install` (first time only), then `npm run build`.
3. Commit and push. Cloudflare deploys `public/` exactly as before.
