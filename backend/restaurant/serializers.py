from rest_framework import serializers
from django.contrib.auth import authenticate, get_user_model
from django.core.files.base import ContentFile
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Restaurant, MenuCategory, MenuItem, Profile, TableQR, Review
from drf_extra_fields.fields import Base64ImageField
import base64
import mimetypes
import uuid
import filetype

User = get_user_model()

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
        
        user = authenticate(username=username, password=password)
        if not user:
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

class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['id', 'menu_item', 'user_name', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'created_at', 'menu_item']

class MenuItemSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)
    categories = serializers.PrimaryKeyRelatedField(many=True, queryset=MenuCategory.objects.all(), required=False)
    reviews = ReviewSerializer(many=True, read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'image', 'categories', 'is_available', 'preparation_time', 'rating', 'average_rating', 'reviews', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'average_rating']
        extra_kwargs = {'name': {'required': True}}

    def get_average_rating(self, obj):
        reviews = obj.reviews.all()
        if not reviews:
            return float(obj.rating) if obj.rating else 0.0
        return round(sum(review.rating for review in reviews) / len(reviews), 1)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['image'] = get_image_representation(instance.image)
        representation['categories'] = [cat.id for cat in instance.categories.all()]
        return representation

class MenuCategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = MenuCategory
        fields = ['id', 'name', 'restaurant', 'image', 'order', 'is_active', 'items']
        read_only_fields = ['id', 'restaurant']

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['image'] = get_image_representation(instance.image)
        return representation

class RestaurantSerializer(serializers.ModelSerializer):
    owner = ProfileSerializer(read_only=True, source='owner.profile')
    logo = serializers.ImageField(required=False, allow_null=True)
    header_image = serializers.ImageField(required=False, allow_null=True)
    owner_username = serializers.CharField(write_only=True, required=False)
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = Restaurant
        fields = ['id', 'short_id', 'owner', 'name', 'description', 'address', 'phone_number', 'logo', 'header_image', 'is_active', 'is_public', 'menu_views', 'tables_count', 'owner_username', 'password', 'created_at', 'updated_at']
        read_only_fields = ['id', 'short_id', 'owner', 'menu_views', 'created_at', 'updated_at']

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        new_username = validated_data.pop('owner_username', None)
        instance = super().update(instance, validated_data)
        user = instance.owner
        changed = False
        if new_username and new_username != user.username:
            user.username = new_username.lower()
            changed = True
        if password:
            user.set_password(password)
            changed = True
        if changed:
            user.save()
        return instance

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['logo'] = get_image_representation(instance.logo)
        representation['header_image'] = get_image_representation(instance.header_image)
        return representation

class CreateRestaurantSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(write_only=True, required=True)
    password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = Restaurant
        fields = ['id', 'name', 'description', 'address', 'phone_number', 'logo', 'header_image', 'owner_username', 'password', 'is_public']
        read_only_fields = ['id']

    def create(self, validated_data):
        from django.db import transaction
        with transaction.atomic():
            username = validated_data.pop('owner_username')
            password = validated_data.pop('password')
            new_admin = User.objects.create_user(username=username, password=password)
            Profile.objects.create(user=new_admin, role='RESTAURANTADMIN')
            validated_data['id'] = uuid.uuid4()
            return Restaurant.objects.create(owner=new_admin, **validated_data)

class TableQRSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)

    class Meta:
        model = TableQR
        fields = ['id', 'code', 'restaurant', 'restaurant_name', 'table_num', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']

class RestaurantMenuSerializer(serializers.ModelSerializer):
    categories = MenuCategorySerializer(many=True, read_only=True)
    menu_items = serializers.SerializerMethodField()

    class Meta:
        model = Restaurant
        fields = ['id', 'name', 'description', 'address', 'phone_number', 'logo', 'header_image', 'categories', 'menu_items']

    def get_menu_items(self, obj):
        items = MenuItem.objects.filter(categories__restaurant=obj, is_available=True).distinct()
        return MenuItemSerializer(items, many=True).data

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['logo'] = get_image_representation(instance.logo)
        representation['header_image'] = get_image_representation(instance.header_image)
        return representation
