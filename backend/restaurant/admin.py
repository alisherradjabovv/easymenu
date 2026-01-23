from django.contrib import admin
from django import forms
from .models import Profile, Restaurant, MenuCategory, MenuItem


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
    readonly_fields = ('created_at', 'updated_at')
    list_editable = ('is_active',)

    fieldsets = (
        ('Umumiy ma\'lumotlar', {'fields': ('name', 'owner', 'description')}),
        ('Manzil va aloqa', {'fields': ('address', 'phone_number')}),
        ('Brend', {'fields': ('logo',)}),
        ('Joylashuv (GPS)', {'fields': ('latitude', 'longitude')}),
        ('Status va sana', {'fields': ('is_active', 'created_at', 'updated_at'), 'classes': ('collapse',)}),
    )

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


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'description', 'price', 'image', 'get_categories', 'is_available', 'preparation_time', 'created_at', 'updated_at')
    list_filter = ('is_available', 'categories__restaurant', 'created_at', 'updated_at', 'preparation_time')
    search_fields = ('name', 'description', 'categories__name')
    list_editable = ('is_available', 'preparation_time')
    filter_horizontal = ('categories',)
    readonly_fields = ('created_at', 'updated_at')

    fieldsets = (
        ('Ovqat ma\'lumotlari', {'fields': ('name', 'description', 'price')}),
        ('Kategoriyalar', {'fields': ('categories',)}),
        ('Rasm va vaqt', {'fields': ('image', 'preparation_time')}),
        ('Status va sana', {'fields': ('is_available', 'created_at', 'updated_at'), 'classes': ('collapse',)}),
    )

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