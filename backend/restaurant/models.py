from django.db import models
from django.conf import settings
from django.core.files.base import ContentFile
from PIL import Image
import io
import os
import random
import string

import uuid

class Restaurant(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='owned_restaurants',
        limit_choices_to={'profile__role__in': ['SUPERADMIN', 'RESTAURANTADMIN']}
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    address = models.CharField(max_length=255, blank=True)
    phone_number = models.CharField(max_length=20, blank=True)
    logo = models.ImageField(upload_to='restaurants/logos/', blank=True, null=True)
    header_image = models.ImageField(upload_to='restaurants/headers/', blank=True, null=True)
    is_active = models.BooleanField(default=True, db_index=True)
    is_public = models.BooleanField(default=True, db_index=True, help_text="Restoranni ommaviy ro'yxatda ko'rsatish")
    menu_views = models.PositiveIntegerField(default=0, db_index=True, help_text="Menyuni ko'rishlar soni")
    tables_count = models.PositiveIntegerField(default=0, help_text="Restoran stollari soni (QR kod uchun)")
    short_id = models.CharField(max_length=10, unique=True, null=True, blank=True, help_text="Qisqa URL uchun identifikator")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs):
        is_new = not Restaurant.objects.filter(pk=self.pk).exists()
        if is_new and not self.short_id:
            self.short_id = self.generate_short_id()

        if self.logo:
            self.logo = self.compress_image(self.logo)
        
        if self.header_image:
            self.header_image = self.compress_image(self.header_image)
        super().save(*args, **kwargs)

    def generate_short_id(self):
        length = 6
        chars = string.ascii_lowercase + string.digits
        while True:
            short_id = ''.join(random.choice(chars) for _ in range(length))
            if not Restaurant.objects.filter(short_id=short_id).exists():
                return short_id

    def compress_image(self, image_field):
        if not image_field:
            return None
        
        try:
            img = Image.open(image_field)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            max_size = (1200, 1200)
            img.thumbnail(max_size, Image.LANCZOS)
            
            output = io.BytesIO()
            img.save(output, format='JPEG', quality=70, optimize=True)
            output.seek(0)
            
            name = os.path.basename(image_field.name)
           
            name = os.path.splitext(name)[0] + ".jpg"
            
            return ContentFile(output.read(), name=name)
        except Exception as e:
            print(f"Image compression failed: {e}")
            return image_field

class MenuCategory(models.Model):
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='categories/images/', blank=True, null=True)
    restaurant = models.ForeignKey(
        Restaurant,
        on_delete=models.CASCADE,
        related_name='categories'
    )
    order = models.IntegerField(default=0, help_text="Kategoriya tartibi")
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['order', 'id']
        unique_together = ['restaurant', 'name']

    def __str__(self) -> str:
        return f"{self.restaurant.name} - {self.name}"

    def save(self, *args, **kwargs):
        if self.image:
            self.image = self.compress_image(self.image)
        super().save(*args, **kwargs)

    def compress_image(self, image_field):
        try:
            img = Image.open(image_field)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            max_size = (800, 800)
            img.thumbnail(max_size, Image.LANCZOS)
            
            output = io.BytesIO()
            img.save(output, format='JPEG', quality=70, optimize=True)
            output.seek(0)
            
            name = os.path.basename(image_field.name)
            name = os.path.splitext(name)[0] + ".jpg"
            
            return ContentFile(output.read(), name=name)
        except Exception as e:
            print(f"Category image compression failed: {e}")
            return image_field

class MenuItem(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, db_index=True)
    image = models.ImageField(upload_to='menu/items/', blank=True, null=True)
    categories = models.ManyToManyField(
        MenuCategory,
        related_name='items',
        blank=True,
        help_text="Ovqat bir necha kategoriyaga kirishi mumkin"
    )
    is_available = models.BooleanField(default=True, db_index=True)
    preparation_time = models.IntegerField(
        default=15,
        help_text="Tayyorlanish vaqti (daqiqa)"
    )
    rating = models.DecimalField(
        max_digits=3,
        decimal_places=1,
        null=True,
        blank=True,
        help_text="Taom reytingi (1.0 - 5.0)"
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        category_names = ", ".join([c.name for c in self.categories.all()])
        return f"{category_names} - {self.name}"

    def save(self, *args, **kwargs):
        if self.image:
            self.image = self.compress_image(self.image)
        super().save(*args, **kwargs)

    def compress_image(self, image_field):
        try:
            img = Image.open(image_field)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            max_size = (800, 800)
            img.thumbnail(max_size, Image.LANCZOS)
            
            output = io.BytesIO()
            img.save(output, format='JPEG', quality=70, optimize=True)
            output.seek(0)
            
            name = os.path.basename(image_field.name)
            name = os.path.splitext(name)[0] + ".jpg"
            
            return ContentFile(output.read(), name=name)
        except Exception as e:
            print(f"Item image compression failed: {e}")
            return image_field


class Review(models.Model):
    menu_item = models.ForeignKey(
        MenuItem,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    user_name = models.CharField(max_length=100)
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)], help_text="Baholash (1 dan 5 gacha)")
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Review for {self.menu_item.name} by {self.user_name} - {self.rating}/5"

class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role = models.CharField(
        max_length=20,
        choices=[
            ('SUPERADMIN', 'SuperAdmin'),
            ('RESTAURANTADMIN', 'RestaurantAdmin'),
        ],
        default='RESTAURANTADMIN'
    )

    def __str__(self):
        return f"{self.user.username} - {self.role}"

class TableQR(models.Model):
    code = models.CharField(max_length=20, unique=True, help_text="QR kodning noyob identifikatori (masalan: 001)")
    restaurant = models.ForeignKey(
        Restaurant,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='table_qrs',
        help_text="Ushbu QR kod biriktirilgan restoran"
    )
    table_num = models.PositiveIntegerField(null=True, blank=True, help_text="Stol raqami")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.code} -> {self.restaurant.name if self.restaurant else 'Unlinked'}"

    class Meta:
        verbose_name = "Table QR"
        verbose_name_plural = "Table QRs"
        ordering = ['code']