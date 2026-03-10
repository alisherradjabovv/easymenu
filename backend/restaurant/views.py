from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import PermissionDenied
from django.db.models import F, Q
from .models import Restaurant, MenuCategory, MenuItem, TableQR, Review
from .permissions import IsRestaurantAdmin, IsSuperAdmin, IsReadOnly, IsRestaurantAdminOrSuperAdmin
from .serializers import (
    LoginSerializer, TokenSerializer, MenuItemSerializer, MenuCategorySerializer,
    RestaurantSerializer, CreateRestaurantSerializer, TableQRSerializer, 
    RestaurantMenuSerializer, ReviewSerializer
)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        token_data = TokenSerializer.get_token_for_user(user)
        return Response(token_data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RestaurantListView(APIView):
    permission_classes = [permissions.AllowAny]
    def get(self, request):
        restaurants = Restaurant.objects.all()
        serializer = RestaurantSerializer(restaurants, many=True)
        return Response(serializer.data)

class RestaurantDetailView(APIView):
    permission_classes = [IsReadOnly | IsRestaurantAdmin | IsSuperAdmin]
    
    def get_object(self, identifier):
        import uuid
        try:
            uuid_obj = uuid.UUID(identifier)
            return get_object_or_404(Restaurant, pk=uuid_obj)
        except ValueError:
            return get_object_or_404(Restaurant, short_id=identifier)

    def get(self, request, pk):
        restaurant = self.get_object(pk)
        serializer = RestaurantSerializer(restaurant)
        return Response(serializer.data)

class RestaurantViewCounterView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request, pk, *args, **kwargs):
        restaurant = get_object_or_404(Restaurant, pk=pk)
        restaurant.menu_views = F('menu_views') + 1
        restaurant.save(update_fields=['menu_views'])
        return Response({"status": "success"}, status=status.HTTP_200_OK)

class CreateRestaurantView(APIView):
    permission_classes = [IsSuperAdmin]
    def post(self, request):
        serializer = CreateRestaurantSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RestaurantUpdateView(APIView):
    permission_classes = [IsSuperAdmin]
    def put(self, request, pk):
        restaurant = get_object_or_404(Restaurant, pk=pk)
        serializer = RestaurantSerializer(restaurant, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RestaurantDestroyView(APIView):
    permission_classes = [IsSuperAdmin]
    def delete(self, request, pk):
        restaurant = get_object_or_404(Restaurant, pk=pk)
        restaurant.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# === CATEGORIES ===
def get_restaurant_id(identifier):
    """Convert string identifier (UUID or short_id) to actual restaurant UUID"""
    import uuid as uuid_module
    try:
        return uuid_module.UUID(str(identifier))
    except ValueError:
        restaurant = get_object_or_404(Restaurant, short_id=identifier)
        return restaurant.id

class MenuCategoryListView(APIView):
    permission_classes = [IsReadOnly]
    def get(self, request, restaurant_pk):
        real_pk = get_restaurant_id(restaurant_pk)
        categories = MenuCategory.objects.filter(restaurant_id=real_pk)
        serializer = MenuCategorySerializer(categories, many=True)
        return Response(serializer.data)

class MenuCategoryCreateView(APIView):
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    def post(self, request, restaurant_pk):
        real_pk = get_restaurant_id(restaurant_pk)
        restaurant = get_object_or_404(Restaurant, pk=real_pk)
        if request.user.profile.role == 'RESTAURANTADMIN' and restaurant.owner != request.user:
            raise PermissionDenied("Bu restoran sizga tegishli emas.")
        serializer = MenuCategorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(restaurant=restaurant)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MenuCategoryUpdateView(APIView):
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    def put(self, request, restaurant_pk, pk):
        real_pk = get_restaurant_id(restaurant_pk)
        category = get_object_or_404(MenuCategory, pk=pk, restaurant_id=real_pk)
        serializer = MenuCategorySerializer(category, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MenuCategoryDetailView(APIView):
    permission_classes = [IsReadOnly]
    def get(self, request, restaurant_pk, pk):
        real_pk = get_restaurant_id(restaurant_pk)
        category = get_object_or_404(MenuCategory, pk=pk, restaurant_id=real_pk)
        serializer = MenuCategorySerializer(category)
        return Response(serializer.data)

class MenuCategoryDestroyView(APIView):
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    def delete(self, request, restaurant_pk, pk):
        real_pk = get_restaurant_id(restaurant_pk)
        category = get_object_or_404(MenuCategory, pk=pk, restaurant_id=real_pk)
        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# === ITEMS ===
class MenuItemListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET': return [IsReadOnly()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get(self, request, restaurant_pk, category_pk):
        real_pk = get_restaurant_id(restaurant_pk)
        search = request.query_params.get('search', '')
        items = MenuItem.objects.filter(categories__id=category_pk, categories__restaurant_id=real_pk).distinct()
        
        if search:
            items = items.filter(Q(name__icontains=search) | Q(categories__name__icontains=search))
        
        paginator = PageNumberPagination()
        page_size = request.query_params.get('page_size')
        if page_size:
            paginator.page_size = int(page_size)

        page = paginator.paginate_queryset(items, request)
        if page is not None:
            serializer = MenuItemSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = MenuItemSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request, restaurant_pk, category_pk):
        real_pk = get_restaurant_id(restaurant_pk)
        category = get_object_or_404(MenuCategory, pk=category_pk, restaurant_id=real_pk)
        if request.user.profile.role == 'RESTAURANTADMIN' and category.restaurant.owner != request.user:
            raise PermissionDenied("Bu kategoriya sizga tegishli emas.")
        serializer = MenuItemSerializer(data=request.data)
        if serializer.is_valid():
            item = serializer.save()
            item.categories.add(category)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MenuItemDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET': return [IsReadOnly()]
        return [(IsRestaurantAdmin | IsSuperAdmin)()]

    def get(self, request, restaurant_pk, category_pk, pk):
        item = get_object_or_404(MenuItem, pk=pk, categories__id=category_pk)
        serializer = MenuItemSerializer(item)
        return Response(serializer.data)

class MenuItemUpdateView(APIView):
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    def put(self, request, restaurant_pk, category_pk, pk):
        item = get_object_or_404(MenuItem, pk=pk, categories__id=category_pk)
        serializer = MenuItemSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MenuItemDestroyView(APIView):
    permission_classes = [IsRestaurantAdminOrSuperAdmin]
    def delete(self, request, restaurant_pk, category_pk, pk):
        item = get_object_or_404(MenuItem, pk=pk, categories__id=category_pk)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class AllRestaurantItemsView(APIView):
    permission_classes = [IsReadOnly]
    def get(self, request, restaurant_pk):
        real_pk = get_restaurant_id(restaurant_pk)
        search = request.query_params.get('search', '')
        items = MenuItem.objects.filter(categories__restaurant_id=real_pk).distinct()
        
        if search:
            items = items.filter(Q(name__icontains=search) | Q(categories__name__icontains=search))

        paginator = PageNumberPagination()
        page_size = request.query_params.get('page_size')
        if page_size:
            paginator.page_size = int(page_size)

        page = paginator.paginate_queryset(items, request)
        if page is not None:
            serializer = MenuItemSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = MenuItemSerializer(items, many=True)
        return Response(serializer.data)

# === REVIEWS ===
class ReviewListCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, item_pk):
        reviews = Review.objects.filter(menu_item_id=item_pk)
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)

    def post(self, request, item_pk):
        item = get_object_or_404(MenuItem, pk=item_pk)
        serializer = ReviewSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(menu_item=item)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# === DYNAMIC QR & RESOLVE ===
class TableQRListView(APIView):
    permission_classes = [IsSuperAdmin]
    def get(self, request):
        qrs = TableQR.objects.all()
        serializer = TableQRSerializer(qrs, many=True)
        return Response(serializer.data)
    
    def post(self, request):
        serializer = TableQRSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TableQRDetailView(APIView):
    permission_classes = [IsSuperAdmin]
    def patch(self, request, pk):
        qr = get_object_or_404(TableQR, pk=pk)
        serializer = TableQRSerializer(qr, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, pk):
        qr = get_object_or_404(TableQR, pk=pk)
        qr.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class ResolveQRView(APIView):
    """Universal kod orqali restoran menyusini to'g'ridan-to'g'ri olish"""
    permission_classes = [permissions.AllowAny]
    authentication_classes = ()

    def get(self, request, code):
        table_qr = get_object_or_404(TableQR, code=code, is_active=True)
        if not table_qr.restaurant:
            return Response(
                {"error": "Bu QR kod hali restoranga biriktirilmagan."},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = RestaurantMenuSerializer(table_qr.restaurant)
        data = serializer.data
        data['table_num'] = table_qr.table_num
        
        return Response(data, status=status.HTTP_200_OK)
