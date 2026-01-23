from rest_framework import serializers
from django.contrib.auth import authenticate, get_user_model
from django.core.files.base import ContentFile
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Restaurant, MenuCategory, MenuItem, Profile
from drf_extra_fields.fields import Base64ImageField
import base64
import mimetypes
import uuid
import filetype

User = get_user_model()
ALLOWED_IMAGE_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024

def _guess_mime_from_filename(file_name):
    detected_type, _ = mimetypes.guess_type(file_name or "")
    return detected_type or "image/jpeg"



def get_image_representation(instance_image):
    if not instance_image:
        return None
    try:
        return instance_image.url
    except Exception:
        return None


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("username", "role")

    def get_role(self, obj):
        try:
            return obj.profile.role
        except Profile.DoesNotExist:
            return None

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    def validate(self, attrs):
        username = attrs.get("username")
        password = attrs.get("password")
        if not username or not password:
            raise serializers.ValidationError("Iltimos, login va parolni kiriting.")
        
        # Username case-insensitive bo'lishi uchun kichik harflarga o'giramiz
        user = authenticate(username=username.lower(), password=password)
        if not user:
            raise serializers.ValidationError("Login yoki parol xato.")
        attrs["user"] = user
        return attrs

class TokenSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()

    @classmethod
    def get_token_for_user(cls, user):
        refresh = RefreshToken.for_user(user)
        response = {
            "username": user.username,
            "role": user.profile.role if hasattr(user, 'profile') else None,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }
        if hasattr(user, 'profile') and user.profile.role == 'RESTAURANTADMIN':
            from .models import Restaurant
            restaurant = Restaurant.objects.filter(owner=user).first()
            if restaurant:
                response["restaurant_id"] = restaurant.id
        return response

class ProfileSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Profile
        fields = ['user', 'username', 'role']
        read_only_fields = ['user', 'username', 'role']

class MenuItemSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)
    categories = serializers.PrimaryKeyRelatedField(many=True, queryset=MenuCategory.objects.all(), required=False)

    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'image', 'categories', 'is_available', 'preparation_time', 'rating', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {'name': {'required': True}}

    def validate_categories(self, value):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.profile.role == 'RESTAURANTADMIN':
            for category in value:
                if category.restaurant.owner != request.user:
                    raise serializers.ValidationError("Kategoriya sizning restoraningizga tegishli emas.")
        return value

    def create(self, validated_data):
        categories = validated_data.pop('categories', [])
        item = super().create(validated_data)
        if categories:
            item.categories.set(categories)
        return item

    def update(self, instance, validated_data):
        categories = validated_data.pop('categories', None)
        instance = super().update(instance, validated_data)
        if categories is not None:
            instance.categories.set(categories)
        return instance

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['image'] = get_image_representation(instance.image)
        representation['categories'] = [cat.id for cat in instance.categories.all()]  # Barcha kategoriyalarni qaytarish
        return representation

class MenuCategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = MenuCategory
        fields = ['id', 'name', 'restaurant', 'image', 'order', 'is_active', 'items']
        read_only_fields = ['id', 'restaurant']
        extra_kwargs = {'name': {'required': True}}

    def validate(self, data):
        request = self.context.get('request')
        restaurant = data.get('restaurant')
        if self.instance:
            restaurant = self.instance.restaurant
        name = data.get('name')
        if MenuCategory.objects.filter(restaurant=restaurant, name=name).exclude(pk=self.instance.pk if self.instance else None).exists():
            raise serializers.ValidationError({"name": "Bu nomdagi kategoriya allaqachon mavjud."})
        return data

    def create(self, validated_data):
        # Base64ImageField allaqachon rasmni decode qiladi
        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Base64ImageField allaqachon rasmni decode qiladi
        return super().update(instance, validated_data)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['image'] = get_image_representation(instance.image)
        return representation

class RestaurantSerializer(serializers.ModelSerializer):  # Yangi: Restaurant uchun bitta serializer
    owner = ProfileSerializer(read_only=True, source='owner.profile')
    logo = serializers.ImageField(required=False, allow_null=True)
    header_image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Restaurant
        fields = ['id', 'owner', 'name', 'description', 'address', 'phone_number', 'logo', 'header_image', 'is_active', 'is_public', 'latitude', 'longitude', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def create(self, validated_data):
        return super().create(validated_data)

    def update(self, instance, validated_data):
        return super().update(instance, validated_data)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['logo'] = get_image_representation(instance.logo)
        representation['header_image'] = get_image_representation(instance.header_image)
        return representation

class CreateRestaurantSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(write_only=True, required=True)
    password = serializers.CharField(write_only=True, required=True)
    logo = serializers.ImageField(write_only=True, required=False, allow_null=True)
    header_image = serializers.ImageField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = Restaurant
        fields = ['id', 'name', 'description', 'address', 'phone_number', 'logo', 'header_image', 'owner_username', 'password', 'is_public', 'latitude', 'longitude']
        read_only_fields = ['id']

    def validate(self, attrs):
        username = attrs.get("owner_username")
        if User.objects.filter(username=username).exists():
            raise serializers.ValidationError({"owner_username": "Bu username allaqachon mavjud."})
        return attrs

    def create(self, validated_data):
        from django.db import transaction
        with transaction.atomic():
            username = validated_data.pop('owner_username')
            password = validated_data.pop('password')
            
            # Create user and profile
            new_admin = User.objects.create_user(username=username, password=password)
            Profile.objects.create(user=new_admin, role='RESTAURANTADMIN')
            
            # Ensure id is generated explicitly for UUID primary key
            validated_data['id'] = uuid.uuid4()
            
            return Restaurant.objects.create(
                owner=new_admin,
                **validated_data
            )


class RestaurantMenuSerializer(serializers.Serializer):
    """
    Geolocation-based menu uchun serializer.
    Eng yaqin restoran ma'lumotlari, kategoriyalar va menu itemlarini qaytaradi.
    """
    restaurant = serializers.SerializerMethodField()
    categories = serializers.SerializerMethodField()
    menu_items = serializers.SerializerMethodField()

    def __init__(self, *args, **kwargs):
        self.distance = kwargs.pop('distance', None)
        self.category_filter = kwargs.pop('category_filter', None)
        super().__init__(*args, **kwargs)

    def get_restaurant(self, obj):
        distance_str = f"{self.distance:.2f} km" if self.distance is not None else None
        return {
            'id': str(obj.id),
            'name': obj.name,
            'description': obj.description,
            'address': obj.address,
            'phone_number': obj.phone_number,
            'logo': get_image_representation(obj.logo),
            'header_image': get_image_representation(obj.header_image),
            'distance': distance_str,
        }

    def get_categories(self, obj):
        categories = obj.categories.filter(is_active=True).order_by('order')
        return [
            {
                'id': cat.id,
                'name': cat.name,
                'image': get_image_representation(cat.image),
                'order': cat.order,
            }
            for cat in categories
        ]

    def get_menu_items(self, obj):
        items = MenuItem.objects.filter(
            categories__restaurant=obj,
            is_available=True
        ).distinct()
        
        if self.category_filter:
            items = items.filter(categories__id=self.category_filter)
        
        return [
            {
                'id': item.id,
                'name': item.name,
                'description': item.description,
                'price': str(item.price),
                'image': get_image_representation(item.image),
                'categories': [cat.id for cat in item.categories.all()],
                'preparation_time': item.preparation_time,
                'rating': str(item.rating) if item.rating else None,
            }
            for item in items
        ]