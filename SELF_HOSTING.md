# Self-Hosting Guide — PURUSATTYAMAM NET COM Partner Portal

This application builds into a standalone production bundle (`dist/`) and includes a built-in production server (`server.mjs`) and Docker configuration so you can host it on any server you own (Linux VPS, Windows Server, Docker host, or shared hosting / cPanel).

---

## Option 1: Node.js + PM2 (Linux / Windows VPS)

**Requirements:** Node.js 20+ (`node -v`)

1. Copy/clone the project folder to your server.
2. Install dependencies and build the production bundle:
   ```bash
   npm install
   npm run build
   ```
3. Test starting the server:
   ```bash
   PORT=3000 npm start
   ```
   Open `http://YOUR_SERVER_IP:3000` (health check available at `/health`).
4. Keep it running 24/7 with PM2:
   ```bash
   npm install -g pm2
   pm2 start server.mjs --name partner-portal
   pm2 save
   pm2 startup
   ```
5. *(Recommended)* Put Nginx in front for a custom domain and free SSL (Certbot):
   ```nginx
   server {
       listen 80;
       server_name portal.yourdomain.com;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```
   Then run `sudo certbot --nginx -d portal.yourdomain.com` for HTTPS.

---

## Option 2: Docker (Fastest on Any Cloud/VPS)

**Requirements:** Docker & Docker Compose

```bash
docker compose up -d --build
```

The portal will run on port `3000` (or set `PORT=8080 docker compose up -d --build` to use another port).

---

## Option 3: Static Hosting (Nginx / Apache / cPanel — No Node.js Needed at Runtime)

1. Build locally on your computer:
   ```bash
   npm install
   npm run build
   ```
2. Upload the contents of the `dist/` folder to your web root (e.g., `/var/www/partner-portal` or `public_html/`).
3. Configure SPA fallback so refreshes always load `index.html`:
   - **Nginx:**
     ```nginx
     server {
         listen 80;
         server_name portal.yourdomain.com;
         root /var/www/partner-portal;
         index index.html;

         location / {
             try_files $uri $uri/ /index.html;
         }
     }
     ```
   - **Apache / cPanel (`.htaccess` inside `public_html/`):**
     ```apache
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
     ```

---

## Note on Data Persistence

Right now, the portal runs entirely in the browser using initial sample data in memory (changes reset when the browser reloads). If you want subscribers, payments, recharges, and tickets saved permanently on your server across devices and staff logins, you will want to connect a database (such as PostgreSQL, MySQL, or SQLite) and backend API routes inside `server.mjs`.
