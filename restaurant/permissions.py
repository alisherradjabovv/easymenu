from rest_framework import permissions
from .models import Restaurant, MenuCategory, MenuItem, Profile

class IsSuperAdmin(permissions.BasePermission):
    """
    SuperAdmin uchun permission: Faqat is_superuser bo'lgan userlar restoranlarni yaratishi, update qilishi va ro'yxatni ko'rishi mumkin.
    # O'ZGARTIRISH: Description ga "update qilishi" qo'shildi, chunki endi SuperAdmin update qila oladi.
    """
    def has_permission(self, request, view):
        # ----Foydalanuvchi authenticated va superuser bo'lishi kerak----
        return request.user.is_authenticated and request.user.is_superuser

    def has_object_permission(self, request, view, obj):
        return request.user.is_authenticated and request.user.is_superuser

class IsRestaurantAdmin(permissions.BasePermission):
    """
    RestaurantAdmin uchun permission: Faqat role='RESTAURANTADMIN' bo'lgan userlar o'z restorani bilan bog'liq category va itemlarni boshqarishi mumkin, lekin restoranlarni update qila olmaydi.
    # O'ZGARTIRISH: Description ga "lekin restoranlarni update qila olmaydi" qo'shildi, chunki endi RestaurantAdmin restaurant update qila olmaydi.
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            return request.user.profile.role == 'RESTAURANTADMIN'
        except Profile.DoesNotExist:
            return False

    def has_object_permission(self, request, view, obj):
        if isinstance(obj, Restaurant):
            return False 
        elif isinstance(obj, MenuCategory):
            return obj.restaurant.owner.user == request.user
        elif isinstance(obj, MenuItem):
            return obj.category.restaurant.owner.user == request.user
        return False