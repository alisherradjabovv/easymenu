# Production Deployment Guide for EasyMenu

## 1. Backend Preparation
```bash
# Update requirements
pip install gunicorn whitenoise psycopg2-binary
# Collect static files
python manage.py collectstatic --noinput
# Run migrations
python manage.py migrate
# Create cache table
python manage.py createcachetable
```

## 2. Environment Variables (.env)
Create a `.env` file in the backend root:
```env
DEBUG=False
SECRET_KEY=your_random_secret_here
ALLOWED_HOSTS=menu.startpetrol.uz
POSTGRES_DB=online_menu
POSTGRES_USER=your_user
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
CORS_ALLOWED_ORIGINS=https://menu.startpetrol.uz
CSRF_TRUSTED_ORIGINS=https://menu.startpetrol.uz
```

## 3. Frontend Build
```bash
cd frontend
npm install
npm run build
# The 'dist' folder should be served by Nginx
```

## 4. Gunicorn Service (`/etc/systemd/system/gunicorn.service`)
```ini
[Unit]
Description=gunicorn daemon
After=network.target

[Service]
User=admin
Group=www-data
WorkingDirectory=/Users/admin/online-menu/backend
ExecStart=/Users/admin/online-menu/backend/venv/bin/gunicorn --workers 3 --bind unix:/run/gunicorn.sock config.wsgi:application

[Install]
WantedBy=multi-user.target
```

## 5. Nginx Final Polish
Serve the `dist` folder directly for maximum speed.
```nginx
location / {
    root /Users/admin/online-menu/frontend/dist;
    try_files $uri $uri/ /index.html;
}
```
