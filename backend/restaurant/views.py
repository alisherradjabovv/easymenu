from django.shortcuts import get_object_or_404
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from .models import Restaurant, MenuCategory, MenuItem
from .permissions import IsRestaurantAdmin, IsSuperAdmin, IsReadOnly, IsRestaurantAdminOrSuperAdmin
from .serializers import (
    LoginSerializer, TokenSerializer, MenuItemSerializer, MenuCategorySerializer,
    RestaurantSerializer, CreateRestaurantSerializer, RestaurantMenuSerializer
)
from .utils import calculate_distance
from rest_framework.generics import ListAPIView, CreateAPIView, RetrieveAPIView, UpdateAPIView, DestroyAPIView, ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework_simplejwt.authentication import JWTAuthentication

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        token_data = TokenSerializer.get_token_for_user(user)
        return Response(token_data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RestaurantListView(ListAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = ()  # Bosh sahifa uchun autentifikatsiya shart emas


class RestaurantDetailView(RetrieveAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsReadOnly | IsRestaurantAdmin | IsSuperAdmin]  # User ko'radi, Admin o'zini


class CreateRestaurantView(CreateAPIView):
    serializer_class = CreateRestaurantSerializer
    permission_classes = [IsSuperAdmin]


class RestaurantUpdateView(UpdateAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = 'pk'


class RestaurantDestroyView(DestroyAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = 'pk'


class MenuCategoryListView(ListAPIView):
    serializer_class = MenuCategorySerializer
    permission_classes = [IsReadOnly]

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        return MenuCategory.objects.filter(restaurant_id=restaurant_pk)


class MenuCategoryCreateView(CreateAPIView):
    serializer_class = MenuCategorySerializer
    permission_classes = [IsRestaurantAdminOrSuperAdmin]

    def perform_create(self, serializer):
        restaurant = get_object_or_404(Restaurant, pk=self.kwargs['restaurant_pk'])
        if (
            self.request.user.profile.role == 'RESTAURANTADMIN'
            and restaurant.owner != self.request.user
            ):
            raise PermissionDenied("Bu restoran sizga tegishli emas.")
        serializer.save(restaurant=restaurant)


class MenuCategoryUpdateView(UpdateAPIView):
    serializer_class = MenuCategorySerializer
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    lookup_field = 'pk'

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        return MenuCategory.objects.filter(restaurant_id=restaurant_pk)


class MenuCategoryDetailView(RetrieveAPIView):
    serializer_class = MenuCategorySerializer
    permission_classes = [IsReadOnly]
    lookup_field = 'pk'

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        return MenuCategory.objects.filter(restaurant_id=restaurant_pk)


class MenuCategoryDestroyView(DestroyAPIView):
    serializer_class = MenuCategorySerializer
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    lookup_field = 'pk'

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        return MenuCategory.objects.filter(restaurant_id=restaurant_pk)


class MenuItemListCreateView(ListCreateAPIView):
    serializer_class = MenuItemSerializer
    authentication_classes = [JWTAuthentication]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsReadOnly()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get_queryset(self):
        restaurant_pk = self.kwargs['restaurant_pk']
        category_pk = self.kwargs['category_pk']
        return MenuItem.objects.filter(
            categories__id=category_pk, 
            categories__restaurant_id=restaurant_pk
        ).prefetch_related('categories').distinct()

    def perform_create(self, serializer):
        restaurant_pk = self.kwargs['restaurant_pk']
        category_pk = self.kwargs['category_pk']
        category = get_object_or_404(MenuCategory, pk=category_pk, restaurant_id=restaurant_pk)
        
        if self.request.user.profile.role == 'RESTAURANTADMIN' and category.restaurant.owner != self.request.user:
            raise PermissionDenied("Bu kategoriya sizga tegishli emas.")
            
        item = serializer.save()
        if category not in item.categories.all():
            item.categories.add(category)


class MenuItemDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = MenuItemSerializer
    authentication_classes = [JWTAuthentication]
    lookup_field = 'pk'

    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsReadOnly()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get_queryset(self):
        restaurant_pk = self.kwargs['restaurant_pk']
        category_pk = self.kwargs['category_pk']
        return MenuItem.objects.filter(categories__id=category_pk, categories__restaurant_id=restaurant_pk).distinct()
    

class MenuItemUpdateView(UpdateAPIView):
    serializer_class = MenuItemSerializer
    lookup_field = 'pk'

    def get_queryset(self):
        return MenuItem.objects.filter(
            categories__id=self.kwargs['category_pk'],
            categories__restaurant_id=self.kwargs['restaurant_pk']
        )
       

class MenuItemDestroyView(DestroyAPIView):
    serializer_class = MenuItemSerializer
    lookup_field = 'pk'

    def get_queryset(self):
        return MenuItem.objects.filter(
            categories__id = self.kwargs['category_pk'],
            categories__restaurant_id = self.kwargs['restaurant_pk']
        )


class NearestMenuView(APIView):
    """
    Geolocation asosida eng yaqin restoran menusini qaytarish.
    
    Query params:
        - lat: Foydalanuvchi latitude (majburiy)
        - lon: Foydalanuvchi longitude (majburiy)
        - category: Kategoriya ID (ixtiyoriy, filtrlash uchun)
    """
    permission_classes = [permissions.AllowAny]
    authentication_classes = ()

    def get(self, request):
        # GPS koordinatalarini olish
        lat_str = request.query_params.get('lat')
        lon_str = request.query_params.get('lon')
        category_filter = request.query_params.get('category')

        # Validatsiya
        if not lat_str or not lon_str:
            return Response(
                {'error': 'GPS koordinatalari (lat va lon) majburiy.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user_lat = float(lat_str)
            user_lon = float(lon_str)
        except ValueError:
            return Response(
                {'error': 'GPS koordinatalari noto\'g\'ri formatda.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Aktiv va GPS koordinatalari bor restaranlarni olish
        restaurants = Restaurant.objects.filter(
            is_active=True,
            latitude__isnull=False,
            longitude__isnull=False
        )

        if not restaurants.exists():
            return Response(
                {'error': 'Hozircha faol restoran topilmadi.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Eng yaqin restaranni topish
        nearest = None
        min_distance = float('inf')

        for restaurant in restaurants:
            distance = calculate_distance(
                user_lat, user_lon,
                float(restaurant.latitude), float(restaurant.longitude)
            )
            if distance < min_distance:
                min_distance = distance
                nearest = restaurant

        if not nearest:
            return Response(
                {'error': 'Yaqin restoran topilmadi.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Serializer bilan javob qaytarish
        serializer = RestaurantMenuSerializer(
            nearest,
            distance=min_distance,
            category_filter=category_filter
        )
        return Response(serializer.data, status=status.HTTP_200_OK)