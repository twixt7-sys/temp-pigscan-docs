# PigHealth — Production Deployment Guide

This document covers deploying the PigHealth platform: Laravel web/API, FastAPI ML service,
MySQL persistence, and Expo mobile distribution.

---

## 1. Environment matrix

| Component | Recommended |
|-----------|-------------|
| OS | Ubuntu 22.04 LTS or Windows Server 2022 |
| PHP | 8.3 – 8.5 with extensions: mbstring, pdo_mysql, gd, zip |
| Node | 20 LTS (Vite build) |
| Python | 3.10 – 3.12 (ML API) |
| Database | MySQL 8+ |
| Web server | Nginx (TLS, PHP-FPM) |
| ML server | Uvicorn behind internal network only |
| Mobile | Expo EAS Build for APK/IPA |
| GPU | Optional — speeds ML training; CPU inference sufficient |

---

## 2. Laravel — `PigHealthWeb/.env`

```dotenv
APP_NAME=PigHealth
APP_ENV=production
APP_DEBUG=false
APP_URL=https://pighealth.example.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=db_pig_health
DB_USERNAME=pighealth
DB_PASSWORD=<strong-password>

ML_API_URL=http://127.0.0.1:8001
ML_API_TIMEOUT=15
ML_MIN_CONFIDENCE=55

MAIL_MAILER=smtp
MAIL_HOST=<smtp-host>
MAIL_PORT=587
MAIL_USERNAME=<mail-user>
MAIL_PASSWORD=<mail-password>
MAIL_FROM_ADDRESS=noreply@pighealth.example.com

SESSION_DRIVER=database
QUEUE_CONNECTION=database
```

---

## 3. Install dependencies

```bash
cd PigHealthWeb
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
npm ci && npm run build
```

---

## 4. Database initialization

```bash
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
```

Create MySQL database:

```sql
CREATE DATABASE db_pig_health CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pighealth'@'localhost' IDENTIFIED BY '<password>';
GRANT ALL ON db_pig_health.* TO 'pighealth'@'localhost';
FLUSH PRIVILEGES;
```

---

## 5. ML API — `PigHealthMLAPI`

```bash
cd PigHealthMLAPI
python -m venv venv
source venv/bin/activate   # Windows: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

`.env`:

```dotenv
PORT=8001
MIN_CONFIDENCE=55
MIN_MARGIN=12
PIG_DETECT_REQUIRED=false
```

Run with systemd:

```ini
[Unit]
Description=PigHealth ML API
After=network.target

[Service]
WorkingDirectory=/srv/pighealth/PigHealthMLAPI
EnvironmentFile=/srv/pighealth/PigHealthMLAPI/.env
ExecStart=/srv/pighealth/PigHealthMLAPI/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8001
Restart=always
User=pighealth

[Install]
WantedBy=multi-user.target
```

> Keep ML API on internal network only — do not expose port 8001 publicly.

---

## 6. Nginx configuration

```nginx
server {
    listen 443 ssl http2;
    server_name pighealth.example.com;

    root /srv/pighealth/PigHealthWeb/public;
    index index.php;

    ssl_certificate     /etc/letsencrypt/live/pighealth.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pighealth.example.com/privkey.pem;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 30d;
        access_log off;
    }
}
```

---

## 7. Mobile production build

Set API URL in `PigHealthMobile/.env` or `app.config`:

```env
EXPO_PUBLIC_API_URL=https://pighealth.example.com
```

```bash
cd PigHealthMobile
npx eas build --platform android
```

Distribute APK to farmers via direct install or Play Store (internal testing track).

---

## 8. Smoke checks

| Check | Expected |
|-------|----------|
| `GET /up` | 200 OK |
| `GET https://pighealth.example.com/login` | Admin login page |
| `GET http://127.0.0.1:8001/` | ML health JSON |
| `POST /api/v1/auth/login` | Token for farmer account |
| Upload detection (web) | ML classification stored |
| `/map` | Leaflet map renders with markers |

---

## 9. Backup

- **Database:** nightly `mysqldump db_pig_health`
- **Images:** `storage/app/public/detections/` → S3 or rsync
- **ML weights:** `PigHealthMLAPI/best-cls.pt` versioned separately

---

## 10. Observability

- Laravel logs: `storage/logs/laravel.log`
- ML API: stdout via systemd journal
- Health endpoints: Laravel `/up`, ML `GET /`

---

## Development quick reference

See root [README.md](../README.md) and [general/Implementation_Status_Summary.md](general/Implementation_Status_Summary.md).
