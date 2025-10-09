from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Restaurant, MenuCategory, MenuItem, Profile
from django.core.files.base import ContentFile
import base64
import re
import uuid

class ProfileSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Profile
        fields = ['user', 'role']
        read_only_fields = ['user', 'role']


class MenuItemSerializer(serializers.ModelSerializer):
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=MenuCategory.objects.all()
    )
    # Optional single category shortcut for writes
    category = serializers.PrimaryKeyRelatedField(
        queryset=MenuCategory.objects.all(), write_only=True, required=False, allow_null=True
    )
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'image', 'categories', 'is_available', 'preparation_time', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_categories(self, value):
        request = self.context.get('request')
        # Login qilmagan yoki profil yo'q bo'lsa cheklov yo'q
        if not request or not request.user.is_authenticated:
            return value
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            return value
        # Restaurant admin faqat o'z restoranining kategoriyalarini ishlata oladi
        if profile.role == 'RESTAURANTADMIN':
            for category in value:
                if category.restaurant.owner != request.user:
                    raise serializers.ValidationError(
                        "Kategoriya sizning restoraningizga tegishli emas."
                    )
        return value

class MenuCategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)
    image = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = MenuCategory
        fields = ['id', 'name', 'restaurant', 'image', 'order', 'is_active', 'items']
        read_only_fields = ['id', 'restaurant']

    def validate(self, data):
        restaurant = data.get('restaurant')
        name = data.get('name')
        if MenuCategory.objects.filter(restaurant=restaurant, name=name).exists():
            raise serializers.ValidationError({"name": "Bu nomdagi kategoriya bu restaran uchun allaqachon mavjud."})
        image = data.get('image')
        if image:
            if not re.match('^data:image/[a-z]+;base64,[a-zA-Z0-9+/=]+$', image):
                raise serializers.ValidationError({"image":"No'togri Rasm Base 64 formatida rasm "})
        return data
    
    def to_representation(self, instance):
        representation = super().to_representation(instance)
        if instance.image:
            with open(instance.image.path, 'rb') as image_file:
                base64_data = base64.b64encode(image_file.read()).decode('utf-8')
                representation['image'] = f"data:image/jpeg;base64,{base64_data}"
        return representation
    
    def create(self, validated_data):
        image = validated_data.pop('image', None)
        if image:
            if ',' in image:
                image = image.split(',')[1]
            try:
                decoded_file = base64.b64decode(image)
                file_extension = 'jpg'
                file_name = f"{uuid.uuid4()}.{file_extension}"
                validated_data['image'] = ContentFile(decoded_file, name=file_name)
            except Exception as e:
                raise serializers.ValidationError({"image": f"Rasmni base64 dan aylantirishda xato "})
        return super().create(validated_data)
    
            

class RestaurantSerializer(serializers.ModelSerializer):
    owner = ProfileSerializer(read_only=True)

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
    logo = serializers.CharField(write_only=True, required=False)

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

        # user, created = User.objects.get_or_create(username=username)
        # if created:
        #     user.set_password(password)
        #     user.save()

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
        if logo_data and logo_data.startswith("data:image"):
            format, imgstr = logo_data.split(";base64,")
            ext = format.split("/")[-1]
            logo_file = ContentFile(base64.b64decode(imgstr), name=f"logo.{ext}")

        # restoran yaratish
        restaurant = Restaurant.objects.create(
            owner=new_admin,
            logo=logo_file,
            **validated_data
        )

        return restaurant

class RestaurantListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = ['id', 'owner', 'name', 'description', 'address', 'phone_number', 'logo', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']