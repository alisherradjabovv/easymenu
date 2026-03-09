from django.contrib import admin
from django import forms
from django.utils.html import format_html
import qrcode
import io
import base64
from .models import Profile, Restaurant, MenuCategory, MenuItem, Review, TableQR


class MenuCategoryInline(admin.TabularInline):
    model = MenuCategory
    extra = 1
    fields = ('name', 'order', 'is_active')


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'description', 'address', 'phone_number', 'logo', 'is_active', 'created_at', 'updated_at')
    list_filter = ('is_active', 'created_at', 'updated_at', 'owner__profile__role')
    search_fields = ('name', 'owner__username', 'address', 'phone_number', 'description')
    inlines = [MenuCategoryInline]
    list_editable = ('is_active',)

    fieldsets = (
        ('Umumiy ma\'lumotlar', {'fields': ('name', 'owner', 'description', 'qr_code_preview')}),
        ('Manzil va aloqa', {'fields': ('address', 'phone_number')}),
        ('Brend', {'fields': ('logo',)}),
        ('Joylashuv (GPS)', {'fields': ('latitude', 'longitude')}),
        ('Status va sana', {'fields': ('is_active', 'created_at', 'updated_at'), 'classes': ('collapse',)}),
    )
    
    readonly_fields = ('created_at', 'updated_at', 'qr_code_preview')

    def qr_code_preview(self, obj):
        if not obj.pk:
            return "QR kod restoran saqlangandan keyin paydo bo'ladi."
        
        # URL generation logic: Use short_id if available, otherwise UUID (for legacy compatibility)
        identifier = obj.short_id if obj.short_id else obj.pk
        url = f"https://easymenu.uz/restaurants/{identifier}"
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(url)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return format_html(
            '<div style="text-align: center;">'
            f'<img src="data:image/png;base64,{img_str}" width="200" height="200" style="margin-bottom: 10px;" />'
            f'<br><a href="{url}" target="_blank" style="font-size: 14px; font-weight: bold;">{url}</a>'
            '<br><span style="color: #666; font-size: 12px;">Chop etish uchun shu QR kodni yuklab oling</span>'
            '</div>'
        )
    qr_code_preview.short_description = "Restoran QR Kodi"
    


    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if hasattr(request.user, 'profile') and request.user.profile.role == 'RESTAURANTADMIN':
            return qs.filter(owner=request.user)
        return qs


@admin.register(MenuCategory)
class MenuCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'image', 'restaurant', 'order', 'is_active')
    list_filter = ('restaurant', 'is_active', 'order')
    search_fields = ('name', 'restaurant__name')
    list_editable = ('order', 'is_active')

    fieldsets = (
        ('Kategoriya ma\'lumotlari', {'fields': ('name', 'image', 'restaurant', 'order')}),
        ('Status', {'fields': ('is_active',)}),
    )

    def get_fieldsets(self, request, obj=None):
        """RESTAURANTADMIN uchun restaurant maydonini yashirish"""
        fieldsets = super().get_fieldsets(request, obj)
        if hasattr(request.user, 'profile') and request.user.profile.role == 'RESTAURANTADMIN':
            new_fieldsets = []
            for name, options in fieldsets:
                fields = list(options['fields'])
                if 'restaurant' in fields:
                    fields.remove('restaurant')
                options = options.copy()
                options['fields'] = tuple(fields)
                new_fieldsets.append((name, options))
            return new_fieldsets
        return fieldsets

    def save_model(self, request, obj, form, change):
        """RESTAURANTADMIN uchun restaurantni avtomatik biriktirish"""
        if hasattr(request.user, 'profile') and request.user.profile.role == 'RESTAURANTADMIN':
            owned_restaurant = request.user.owned_restaurants.first()
            if owned_restaurant:
                obj.restaurant = owned_restaurant
        super().save_model(request, obj, form, change)


class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    readonly_fields = ('user_name', 'rating', 'comment', 'created_at')
    can_delete = True
    show_change_link = True



@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'description', 'price', 'image', 'get_categories', 'is_available', 'preparation_time', 'created_at', 'updated_at')
    list_filter = ('is_available', 'categories__restaurant', 'created_at', 'updated_at', 'preparation_time')
    search_fields = ('name', 'description', 'categories__name')
    list_editable = ('is_available', 'preparation_time')
    filter_horizontal = ('categories',)
    inlines = [ReviewInline]
    readonly_fields = ('created_at', 'updated_at', 'get_average_rating')


    fieldsets = (
        ('Ovqat ma\'lumotlari', {'fields': ('name', 'description', 'price', 'get_average_rating')}) ,
        ('Kategoriyalar', {'fields': ('categories',)}),
        ('Rasm va vaqt', {'fields': ('image', 'preparation_time')}),
        ('Status va sana', {'fields': ('is_available', 'created_at', 'updated_at'), 'classes': ('collapse',)}),
    )

    def get_average_rating(self, obj):
        reviews = obj.reviews.all()
        if not reviews:
            return obj.rating if obj.rating else 0
        return round(sum(review.rating for review in reviews) / len(reviews), 1)
    get_average_rating.short_description = 'O\'rtacha reyting'


    def get_categories(self, obj):
        """Kategoriyalarni ko'rsatish uchun"""
        return ", ".join([c.name for c in obj.categories.all()])
    get_categories.short_description = 'Kategoriyalar'

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if hasattr(request.user, 'profile') and request.user.profile.role == 'RESTAURANTADMIN':
            owned_restaurant = request.user.owned_restaurants.first()
            if owned_restaurant:
                return qs.filter(categories__restaurant=owned_restaurant).distinct()
        return qs


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role')
    list_filter = ('role',)
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('user',)

    fieldsets = (
        ('Foydalanuvchi ma\'lumotlari', {'fields': ('user', 'role')}),
    )

    def has_add_permission(self, request):
        """Profile qo'shishni cheklash - User model orqali boshqariladi"""
        return False

    def has_delete_permission(self, request, obj=None):
        """Profile o'chirishni cheklash"""
        return False


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('user_name', 'menu_item', 'rating', 'created_at')
    list_filter = ('rating', 'created_at', 'menu_item__categories__restaurant')
    search_fields = ('user_name', 'comment', 'menu_item__name')
    readonly_fields = ('created_at',)
