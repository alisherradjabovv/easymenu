from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import Restaurant, MenuCategory, MenuItem
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .permissions import IsRestaurantAdmin, IsSuperAdmin
from .serializers import (
    ProfileSerializer, MenuItemSerializer, MenuCategorySerializer,
    RestaurantSerializer, CreateRestaurantSerializer, UpdateRestaurantSerializer, RestaurantListSerializer,
    LoginSerializer, TokenSerializer
)
from rest_framework.generics import (
    ListAPIView, CreateAPIView, RetrieveAPIView, ListCreateAPIView, UpdateAPIView, DestroyAPIView, RetrieveDestroyAPIView
)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
@csrf_exempt
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        token_data = TokenSerializer.get_token_for_user(user)
        return Response(token_data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@method_decorator(csrf_exempt, name='dispatch')
class RestaurantListView(ListAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantListSerializer
    permission_classes = [permissions.AllowAny]

@method_decorator(csrf_exempt, name='dispatch')
class RestaurantDetailView(RetrieveAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.AllowAny]

@method_decorator(csrf_exempt, name='dispatch')
class CreateRestaurantView(CreateAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = CreateRestaurantSerializer
    permission_classes = [IsSuperAdmin]

@method_decorator(csrf_exempt, name='dispatch')
class RestaurantUpdateView(UpdateAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = UpdateRestaurantSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = 'pk'

@method_decorator(csrf_exempt, name='dispatch')
class RestaurantDestroyView(DestroyAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = 'pk'

@method_decorator(csrf_exempt, name='dispatch')
class MenuCategoryListCreateView(ListCreateAPIView):
    serializer_class = MenuCategorySerializer
    authentication_classes = []  # Authentication o'chirildi - hamma requestlar uchun

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [(IsRestaurantAdmin | IsSuperAdmin)]()

    def get_authenticators(self):
        if self.request.method == 'GET':
            return []  # GET uchun authentication talab qilinmaydi
        # POST uchun authentication kerak, lekin permission check qiladi
        return []

    def get_queryset(self):
        restaurant = get_object_or_404(Restaurant, pk=self.kwargs.get('restaurant_pk'))
        return MenuCategory.objects.filter(restaurant=restaurant)

    def perform_create(self, serializer):
        restaurant = get_object_or_404(Restaurant, pk=self.kwargs['restaurant_pk'])
        serializer.save(restaurant=restaurant)

@method_decorator(csrf_exempt, name='dispatch')
class MenuCategoryDetailView(RetrieveDestroyAPIView):
    queryset = MenuCategory.objects.all()
    serializer_class = MenuCategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        return MenuCategory.objects.filter(restaurant__pk=restaurant_pk)
    authentication_classes = []  # Authentication o'chirildi

@method_decorator(csrf_exempt, name='dispatch')
class MenuItemListCreateView(ListCreateAPIView):
    serializer_class = MenuItemSerializer
    authentication_classes = []  # Authentication o'chirildi - hamma requestlar uchun

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [(IsRestaurantAdmin | IsSuperAdmin)]()

    def get_authenticators(self):
        if self.request.method == 'GET':
            return []  # GET uchun authentication talab qilinmaydi
        # POST uchun authentication kerak, lekin permission check qiladi
        return []

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        category = get_object_or_404(
            MenuCategory,
            pk=self.kwargs['category_pk'],
            restaurant__pk=restaurant_pk,
        )
        return MenuItem.objects.filter(categories=category)

    def perform_create(self, serializer):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        category = get_object_or_404(
            MenuCategory,
            pk=self.kwargs['category_pk'],
            restaurant__pk=restaurant_pk,
        )
        item = serializer.save()
        item.categories.add(category)

@method_decorator(csrf_exempt, name='dispatch')
class MenuItemDetailView(RetrieveDestroyAPIView):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get_queryset(self):
        restaurant_pk = self.kwargs.get('restaurant_pk')
        category_pk = self.kwargs.get('category_pk')
        return MenuItem.objects.filter(
            categories__pk=category_pk,
            categories__restaurant__pk=restaurant_pk,
        ).distinct()
    authentication_classes = []  # Authentication o'chirildi