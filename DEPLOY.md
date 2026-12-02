# Deploying Chairly Demo to `salon.hadhihavath.in`

## 1. Build Locally
```bash
npm install
npm run build
```
This outputs a ready-to-deploy static folder in `dist/` (with `wrangler.jsonc` configured for Cloudflare Workers SPA routing and `vercel.json` for Vercel).

---

## 2. Quickest Deploy Options

### Option A: Cloudflare Pages (Recommended if `hadhihavath.in` DNS is on Cloudflare)
```bash
npx wrangler pages deploy dist --project-name chairly-salon-demo
```
Then in Cloudflare Dashboard → **Workers & Pages** → `chairly-salon-demo` → **Custom domains** → Add `salon.hadhihavath.in`. SSL and DNS CNAME are provisioned automatically.

### Option B: Vercel
```bash
npx vercel --prod
```
In Vercel Project Settings → **Domains** → Add `salon.hadhihavath.in` and add the `CNAME` record (`salon` → `cname.vercel-dns.com`) in your DNS panel.

### Option C: Nginx VPS
Upload `dist/` to `/var/www/salon.hadhihavath.in`, then use:
```nginx
server {
    listen 80;
    server_name salon.hadhihavath.in;
    root /var/www/salon.hadhihavath.in;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
Enable HTTPS with:
```bash
sudo certbot --nginx -d salon.hadhihavath.in
```
