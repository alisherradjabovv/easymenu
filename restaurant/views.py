from django.shortcuts import get_object_or_404
from .models import Restaurant, MenuCategory, MenuItem
from rest_framework import generics, permissions
from .permissions import IsRestaurantAdmin, IsSuperAdmin
from .serializers import (
    ProfileSerializer, MenuItemSerializer, MenuCategorySerializer,
    RestaurantSerializer, CreateRestaurantSerializer, UpdateRestaurantSerializer, RestaurantListSerializer
)
from rest_framework.generics import (
    ListAPIView, CreateAPIView, RetrieveAPIView, ListCreateAPIView, UpdateAPIView, DestroyAPIView
)

class RestaurantListView(ListAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantListSerializer
    permission_classes = [permissions.AllowAny]

class RestaurantDetailView(RetrieveAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.AllowAny]

class CreateRestaurantView(CreateAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = CreateRestaurantSerializer
    permission_classes = [IsSuperAdmin]

class RestaurantUpdateView(UpdateAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = UpdateRestaurantSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = 'pk'

class RestaurantDestroyView(DestroyAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = 'pk'

class MenuCategoryListCreateView(ListCreateAPIView):
    serializer_class = MenuCategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get_queryset(self):
        restaurant = get_object_or_404(Restaurant, pk=self.kwargs.get('restaurant_pk'))
        return MenuCategory.objects.filter(restaurant=restaurant)

    def perform_create(self, serializer):
        restaurant = get_object_or_404(Restaurant, pk=self.kwargs['restaurant_pk'])
        serializer.save(restaurant=restaurant)

class MenuCategoryDetailView(RetrieveAPIView):
    queryset = MenuCategory.objects.all()
    serializer_class = MenuCategorySerializer
    permission_classes = [permissions.AllowAny]

class MenuItemListCreateView(ListCreateAPIView):
    serializer_class = MenuItemSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get_queryset(self):
        category = get_object_or_404(MenuCategory, pk=self.kwargs['category_pk'])
        return MenuItem.objects.filter(categories=category)

    def perform_create(self, serializer):
        category = get_object_or_404(MenuCategory, pk=self.kwargs['category_pk'])
        item = serializer.save()
        item.categories.add(category)

class MenuItemDetailView(RetrieveAPIView):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.AllowAny]