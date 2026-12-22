# Set up the private AI helper (free)

The website is public, so the AI key lives in a small Cloudflare Worker
instead. The app sends an idea and a passcode to the Worker; the Worker asks
Google Gemini for a pattern, checks the stitch counts, and sends it back.

Never put the key or passcode in GitHub, a chat, or the app's code.

1. **Google key.** Sign in to https://aistudio.google.com/apikey with a
   personal Google account, choose Create API key, and copy it. Leave billing
   off so the key stays on the free plan.
2. **Worker.** At https://dash.cloudflare.com open Workers & Pages, create a
   Worker from the Hello World starter, name it `stitchbook-ai`, and deploy it.
3. **Code.** Choose Edit code, delete everything in the editor, paste all of
   `worker/stitchbook-ai-worker.js`, and deploy.
4. **Secrets.** In the Worker's Settings → Variables and Secrets, add two
   entries with the type Secret, then deploy:
   - `GEMINI_API_KEY`: the Google key
   - `STITCHBOOK_PASSCODE`: a passcode you make up, at least 10 characters
5. **Check.** Open the Worker's `workers.dev` address. Both lines should say
   `set`.
6. **Connect.** In Stitchbook, open Studio settings → AI pattern drafts and
   enter that address and the passcode. Do this on each device.

To change the passcode, edit the secret and reconnect each device. To switch
the helper off, delete the Worker or the Google key.

Optional variables: `GEMINI_MODEL` (default `gemini-3.8-flash`) and
`ALLOWED_ORIGIN` (default `https://grobergl.github.io`).

After changing `worker/index.js` or the files it uses in `src/`, run
`npm run build:worker` and paste the new bundle into Cloudflare again.
