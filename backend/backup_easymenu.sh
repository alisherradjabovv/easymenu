#!/bin/bash

# Configuration
BACKUP_DIR="/root/easymenu/easymenu/backend/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DATABASE_CONTAINER="online_menu_postgres"
DATABASE_NAME="online_menu_db"
DATABASE_USER="postgres"
MEDIA_DIR="/root/easymenu/easymenu/backend/media"
ENV_FILE="/root/easymenu/easymenu/backend/.env"
DOCKER_COMPOSE_FILE="/root/easymenu/easymenu/backend/docker-compose.yml"

# Create a folder for this specific backup
CURRENT_BACKUP_FOLDER="$BACKUP_DIR/backup_$TIMESTAMP"
mkdir -p "$CURRENT_BACKUP_FOLDER"

echo "Starting backup process: $TIMESTAMP"

# 1. Database Backup
echo "Dumping database..."
docker exec $DATABASE_CONTAINER pg_dump -U $DATABASE_USER $DATABASE_NAME > "$CURRENT_BACKUP_FOLDER/database_dump.sql"

# 2. Media Files Backup
if [ -d "$MEDIA_DIR" ]; then
    echo "Archiving media files..."
    # Calculate source size for verification
    SOURCE_SIZE=$(du -sb "$MEDIA_DIR" | cut -f1)
    
    tar -czf "$CURRENT_BACKUP_FOLDER/media_backup.tar.gz" -C "/root/easymenu/easymenu/backend" media
    
    # Verification
    ARCHIVE_SIZE=$(stat -c%s "$CURRENT_BACKUP_FOLDER/media_backup.tar.gz")
    echo "Source Media Size: $((SOURCE_SIZE / 1024 / 1024)) MB"
    echo "Archive Media Size: $((ARCHIVE_SIZE / 1024 / 1024)) MB (compressed)"
    
    if [ $ARCHIVE_SIZE -lt 1000000 ] && [ $SOURCE_SIZE -gt 10000000 ]; then
        echo "WARNING: Media archive seems suspiciously small!"
    fi
else
    echo "Media directory not found, skipping..."
fi

# 3. Configuration Files Backup
echo "Backing up configuration files..."
cp "$ENV_FILE" "$CURRENT_BACKUP_FOLDER/.env"
cp "$DOCKER_COMPOSE_FILE" "$CURRENT_BACKUP_FOLDER/docker-compose.yml"

# 4. Create a final archive
echo "Creating final backup archive..."
tar -czf "$BACKUP_DIR/full_backup_$TIMESTAMP.tar.gz" -C "$BACKUP_DIR" "backup_$TIMESTAMP"

# Cleanup temporary folder
rm -rf "$CURRENT_BACKUP_FOLDER"

echo "Backup completed successfully! Location: $BACKUP_DIR/full_backup_$TIMESTAMP.tar.gz"
