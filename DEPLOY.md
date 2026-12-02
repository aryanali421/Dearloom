# Putting Dearloom online for free

You need four free accounts: **GitHub** (stores the code), **Turso** (the database), **Brevo** (sends the emails) and **Render** (runs the site). An optional fifth, **cron-job.org**, makes scheduled letters go out on time even when nobody is using the site.

None of them need a card. It takes about 30 minutes. Keep a notes file open to paste values into as you go.

---

## 1. Put the code on GitHub

1. Sign in at github.com and click **New repository**. Name it `dearloom`, choose **Private**, and click **Create repository**.
2. On the new repository's page click **uploading an existing file**.
3. Drag in **everything inside** the `dearloom` folder (not the folder itself):
   - the `public` folder
   - `server.py`, `render.yaml`, `requirements.txt`, `README.md`, `DEPLOY.md`
   - `.env.example` and `.gitignore`, if you can see them (on a Mac, press Cmd+Shift+. to show hidden files)

   Do **not** upload `.env` or `unfold.db`.
4. Click **Commit changes**.

## 2. Create the database on Turso

1. Sign up at turso.tech.
2. Create a database: name it `dearloom` and pick the region closest to you.
3. Open the database and copy its **URL**. It starts with `libsql://`. Paste it into your notes as `TURSO_DATABASE_URL`.
4. Create a **token** for that database (read and write). Copy it into your notes as `TURSO_AUTH_TOKEN`. Treat it like a password.

Dearloom creates its tables by itself the first time it starts.

## 3. Set up email on Brevo

1. Sign up at brevo.com (the free plan sends up to 300 emails a day).
2. Add a sender: in **Senders, domains and dedicated IPs**, add the email address letters should come from, then click the link Brevo emails you to verify it.
   Put it in your notes as `SENDER_EMAIL`.
3. Create an API key: in **SMTP & API → API keys**, generate a new key and copy it into your notes as `BREVO_API_KEY`. Treat it like a password.
4. If Brevo asks you to finish your profile or activate transactional email, do that now, or sending will be refused.

About inboxes: sending from a Gmail or Outlook address through another service sometimes lands in spam. Test with your own inboxes first. If letters land in spam, a cheap domain verified in Brevo fixes it.

## 4. Run the site on Render

1. Sign up at render.com with your GitHub account.
2. Click **New → Blueprint** and choose your `dearloom` repository. Render reads `render.yaml` and sets everything up.
3. When it asks for values, fill in:

   | Name | Value |
   |---|---|
   | `PUBLIC_URL` | `https://dearloom.onrender.com` for now (you'll correct it in step 5) |
   | `TURSO_DATABASE_URL` | from step 2 |
   | `TURSO_AUTH_TOKEN` | from step 2 |
   | `BREVO_API_KEY` | from step 3 |
   | `SENDER_EMAIL` | from step 3 |
   | `GROQ_API_KEY` | optional, for AI writing help |

   `TICK_KEY` fills itself in.
4. Click **Apply**. The first deploy takes a few minutes.
5. Copy your site's real address from the top of the service page (for example `https://dearloom-ab12.onrender.com`). Go to **Environment**, set `PUBLIC_URL` to exactly that address with no slash at the end, and save. Render restarts the site.

**Check it:** open `https://YOUR-ADDRESS/api/health`. You should see `"database": "turso"` and `"email": "ready"`. If `email` shows a sentence instead, it tells you which setting is missing.

## 5. Keep scheduled letters on time (optional but recommended)

On the free plan, Render puts the site to sleep after about 15 minutes with no visitors, and a sleeping site can't send scheduled letters. A free "ping" every 5 minutes wakes it and sends whatever is due.

1. In Render, open **Environment** and copy the value of `TICK_KEY`.
2. Sign up at cron-job.org and create a cron job:
   - URL: `https://YOUR-ADDRESS/api/tick?key=YOUR_TICK_KEY`
   - Schedule: every 5 minutes
3. Save it. Each run sends any letters that are due.

"Send now" doesn't need this: it sends as soon as you seal the letter.

## 6. Test the email

1. Open your site, create an account, write a short letter and choose **Seal & send → Right now**. Send it to your own email address.
2. It should arrive within a minute. Check spam too the first time.
3. If it doesn't arrive, open **My letters**. A failed letter shows the reason, and **Retry** sends it again once you've fixed the setting.

## Good to know

- **First visit is slow:** after the site has been asleep, the first page takes 30–60 seconds to load. That's the free plan.
- **Size:** photos are shrunk when you add them, but letters full of photos or a long song still take space. Turso's free plan includes 5 GB.
- **Updating the site later:** upload the changed files to GitHub again and Render redeploys by itself.
- **Your keys:** never put `TURSO_AUTH_TOKEN`, `BREVO_API_KEY` or `.env` in GitHub or in a chat.

## Running on your own computer

```
python server.py
```

Then open http://localhost:8000. With no Turso settings it uses a local `unfold.db` file. To send real email locally, copy `.env.example` to `.env` and fill in Brevo or SMTP.
