from rest_framework import permissions
from .models import Restaurant, MenuCategory, MenuItem, Profile

class IsSuperAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_superuser

    def has_object_permission(self, request, view, obj):
        return request.user.is_authenticated and request.user.is_superuser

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
                return request.method in permissions.SAFE_METHODS
            elif isinstance(obj, MenuCategory):
                return obj.restaurant.owner.user == request.user
            elif isinstance(obj, MenuItem):
                return obj.category.restaurant.owner.user == request.user
            return False
        except Profile.DoesNotExist:
            return False

class IsAuthenticatedOrReadOnlyForUsers(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return False

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return False