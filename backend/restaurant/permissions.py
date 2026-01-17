from rest_framework import permissions
from .models import Restaurant, MenuCategory, MenuItem, Profile

class IsSuperAdmin(permissions.BasePermission):
    def _is_superadmin(self, user):
        if not getattr(user, 'is_authenticated', False):
            return False
        # Allow either Django superuser flag or Profile role SUPERADMIN
        if getattr(user, 'is_superuser', False):
            return True
        try:
            return getattr(user, 'profile', None) is not None and user.profile.role == 'SUPERADMIN'
        except Exception:
            return False

    def has_permission(self, request, view):
        return self._is_superadmin(request.user)

    def has_object_permission(self, request, view, obj):
        return self._is_superadmin(request.user)

class IsRestaurantAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            if request.user.profile.role != 'RESTAURANTADMIN':
                return False
            return True
        except Profile.DoesNotExist:
            return False

    def has_object_permission(self, request, view, obj):
        if not request.user.is_authenticated:
            return False
        try:
            if request.user.profile.role != 'RESTAURANTADMIN':
                return False
            if isinstance(obj, Restaurant):
                return obj.owner == request.user
            elif isinstance(obj, MenuCategory):
                return obj.restaurant.owner == request.user
            elif isinstance(obj, MenuItem):
                if obj. categories.exists():
                    return obj.categories.first().restaurant.owner == request.user
                return False
            return False
        except Profile.DoesNotExist:
            return False

class IsReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
            return request.method in permissions.SAFE_METHODS

    def has_object_permission(self, request, view, obj):
        return request.method in permissions.SAFE_METHODS
    
class IsRestaurantAdminOrSuperAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user

        if not user.is_authenticated:
            return False

        # 1) SUPERADMIN ruxsat
        if getattr(user, 'is_superuser', False):
            return True

        try:
            role = user.profile.role
        except Profile.DoesNotExist:
            return False

        # 2) Profile.role orqali tekshirish
        if role in ["SUPERADMIN", "RESTAURANTADMIN"]:
            return True

        return False
    

    def has_object_permission(self, request, view, obj):
        user = request.user

        # SUPERADMIN — hamma joyga ruxsat
        if getattr(user, 'is_superuser', False):
            return True
        
        try:
            role = user.profile.role
        except Profile.DoesNotExist:
            return False

        # SUPERADMIN (profile.role) — hamma joyga ruxsat
        if role == "SUPERADMIN":
            return True
        
        # RestaurantAdmin bo‘lsa owner check
        if role == "RESTAURANTADMIN":
            if isinstance(obj, Restaurant):
                return obj.owner == user
            elif isinstance(obj, MenuCategory):
                return obj.restaurant.owner == user
            elif isinstance(obj, MenuItem):
                # Agar item bir nechta kategoriya bo‘lsa birinchisini tekshiramiz
                if obj.categories.exists():
                    return obj.categories.first().restaurant.owner == user
                return False
        
        return False
