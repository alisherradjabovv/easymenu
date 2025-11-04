from rest_framework import serializers
from django.contrib.auth import authenticate, get_user_model
from django.core.files.base import ContentFile
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Restaurant, MenuCategory, MenuItem, Profile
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

def decode_base64_image(image_data, field_name='image'):
    """
    Shared function to decode base64 image data with validations.
    """
    if not image_data:
        return None
    if isinstance(image_data, str) and image_data.startswith('data:image'):
        try:
            header, b64data = image_data.split(',', 1)
        except ValueError:
            raise serializers.ValidationError({field_name: "Noto'g'ri data URL format."})
        try:
            mime = header.split(':', 1)[1].split(';', 1)[0]
        except Exception:
            mime = None
    else:
        b64data = image_data
        mime = None
    try:
        decoded = base64.b64decode(b64data)
    except Exception:
        raise serializers.ValidationError({field_name: "Base64 dekodlashda xato."})

    if len(decoded) > MAX_IMAGE_BYTES:
        raise serializers.ValidationError({field_name: "Rasm hajmi juda katta (5MB dan oshmasin)."})

    kind = filetype.guess(decoded)
    detected_mime = kind.mime if kind else None
    final_mime = mime or detected_mime or "image/jpeg"
    if final_mime not in ALLOWED_IMAGE_MIME_TYPES:
        raise serializers.ValidationError({field_name: "Rasm formati qo'llab-quvvatlanmaydi. Faqat JPEG/PNG/WebP."})

    ext = (kind.extension if kind else None) or (final_mime.split('/')[-1] if final_mime else 'jpg') or 'jpg'
    file_name = f"{uuid.uuid4()}.{ext}"
    return ContentFile(decoded, name=file_name)

def get_image_representation(instance_image):
    """
    Shared function to get image URL or base64 representation based on size.
    """
    if not instance_image:
        return None
    try:
        instance_image.open('rb')
        with instance_image.open('rb') as image_file:
            data = image_file.read()
            if len(data) > 256 * 1024:
                return instance_image.url
            kind = filetype.guess(data)
            mime = kind.mime if kind else _guess_mime_from_filename(getattr(instance_image, 'name', None))
            base64_data = base64.b64encode(data).decode('utf-8')
            return f"data:{mime};base64,{base64_data}"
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
            raise serializers.ValidationError("Login yoki parol xato.")

        attrs["user"] = user
        return attrs


class TokenSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()

    @classmethod
    def get_token_for_user(cls, user):
        refresh = RefreshToken.for_user(user)
        try:
            # If the user is a restaurant admin, return their restaurant id
            from .models import Restaurant
            restaurant_id = Restaurant.objects.filter(owner=user).values_list('id', flat=True).first()
        except Exception:
            restaurant_id = None
        return {
            "username": user.username,
            "role": user.profile.role if hasattr(user, 'profile') else None,
            "restaurant_id": restaurant_id,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }

class ProfileSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    
    class Meta:
        model = Profile
        fields = ['user', 'role']
        read_only_fields = ['user', 'role']
 
class MenuItemSerializer(serializers.ModelSerializer):
    image = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    category = serializers.SerializerMethodField(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=MenuCategory.objects.all(), write_only=True, required=False
    )
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'image', 'category', 'category_id', 'is_available', 'preparation_time', 'created_at', 'updated_at']
        read_only_fields = ['id', 'category', 'created_at', 'updated_at']
        extra_kwargs = {
            'name': {'required': True},
        }

    def get_category(self, obj):
        first_category = obj.categories.first()
        return first_category.id if first_category else None

    def validate_category_id(self, value):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return value
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            return value
        if profile.role == 'RESTAURANTADMIN':
            if value.restaurant.owner != request.user:
                raise serializers.ValidationError(
                    "Kategoriya sizning restoraningizga tegishli emas."
                )
        return value  

    def create(self, validated_data):
        category = validated_data.pop('category_id', None)
        image_data = validated_data.pop('image', None)
        if image_data:
            validated_data['image'] = decode_base64_image(image_data)
        item = super().create(validated_data)
        if category:
            item.categories.add(category)
        return item

    def update(self, instance, validated_data):
        category = validated_data.pop('category_id', None)
        image_data = validated_data.pop('image', None)
        if image_data is not None:
            if image_data == '' or image_data is False:
                instance.image = None
            else:
                instance.image = decode_base64_image(image_data)
        instance = super().update(instance, validated_data)
        if category:
            instance.categories.clear()
            instance.categories.add(category)
        return instance

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['image'] = get_image_representation(instance.image)
        return representation

class MenuCategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)
    image = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = MenuCategory
        fields = ['id', 'name', 'restaurant', 'image', 'order', 'is_active', 'items']
        read_only_fields = ['id', 'restaurant']
        extra_kwargs = {
            'name': {'required': True},
        }

    def validate(self, data):
        if 'name' not in data or not data.get('name'):
            raise serializers.ValidationError({"name": "Nom majburiy maydon."})

        restaurant = data.get('restaurant')
        if restaurant is None:
            view = self.context.get('view')
            restaurant_pk = getattr(view, 'kwargs', {}).get('restaurant_pk') if view else None
            if restaurant_pk is not None:
                try:
                    restaurant = Restaurant.objects.get(pk=restaurant_pk)
                except Restaurant.DoesNotExist:
                    raise serializers.ValidationError({"restaurant": "Restoran topilmadi."})
            if restaurant is None:
                raise serializers.ValidationError({"restaurant": "Restoran topilmadi yoki URL dan olinmadi."})
            data['restaurant'] = restaurant

        name = data['name']
        if MenuCategory.objects.filter(restaurant=restaurant, name=name).exclude(pk=self.instance.pk if self.instance else None).exists():
            raise serializers.ValidationError({"name": "Bu nomdagi kategoriya bu restaran uchun allaqachon mavjud."})
        return data
    
    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['image'] = get_image_representation(instance.image)
        return representation
    
    def create(self, validated_data):
        image_data = validated_data.pop('image', None)
        if image_data:
            validated_data['image'] = decode_base64_image(image_data)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        image_data = validated_data.pop('image', None)
        if image_data is not None:
            if image_data == '' or image_data is False:
                instance.image = None
            else:
                instance.image = decode_base64_image(image_data)
        return super().update(instance, validated_data)

class RestaurantSerializer(serializers.ModelSerializer):
    owner = ProfileSerializer(read_only=True, source='owner.profile')

    class Meta:
        model = Restaurant
        fields = ['id', 'owner', 'name', 'description', 'address', 'phone_number', 'logo', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

class UpdateRestaurantSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = Restaurant
        fields = ['name', 'password']
    def update(self, instance, validated_data):
        instance.name = validated_data.get('name', instance.name)
        password = validated_data.pop('password', None)
        if password and instance.owner:
            instance.owner.set_password(password)
            instance.owner.save() 
        instance.save()  
        return instance 

class CreateRestaurantSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(write_only=True, required=True)
    password = serializers.CharField(write_only=True, required=True)
    logo = serializers.CharField(write_only=True, required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = Restaurant
        fields = ['name', 'logo', 'owner_username', 'password']

    def validate(self, attrs):
        User = get_user_model()
        username = attrs.get("owner_username")

        if User.objects.filter(username=username).exists():
            raise serializers.ValidationError({
                "owner_username": "Bu username allaqachon mavjud. Iltimos boshqa username tanlang"
            })
        return attrs

    def create(self, validated_data):
        User = get_user_model()

        username = validated_data.pop('owner_username')
        password = validated_data.pop('password')
        
        new_admin, created = User.objects.get_or_create(
            username=username,
            defaults={"password": password}
        )
        if not created:
            raise serializers.ValidationError({
                "owner_username": "Bu username allaqachon mavjud."
            })
        else:
            new_admin.set_password(password)
            new_admin.save()
        
        Profile.objects.create(user=new_admin, role='RESTAURANTADMIN')
        logo_data = validated_data.pop("logo", None)
        logo_file = None
        if logo_data:
            logo_file = decode_base64_image(logo_data, field_name='logo')

        restaurant = Restaurant.objects.create(
            owner=new_admin,
            logo=logo_file,
            **validated_data
        )

        return restaurant

class RestaurantListSerializer(serializers.ModelSerializer):
    owner = ProfileSerializer(read_only=True, source='owner.profile')

    class Meta:
        model = Restaurant
        fields = ['id', 'owner', 'name', 'description', 'address', 'phone_number', 'logo', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']