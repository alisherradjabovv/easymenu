from django.urls import path
from .views import(
    RestaurantListView, RestaurantDetailView,  RestaurantUpdateView,
    CreateRestaurantView,RestaurantDestroyView,

    MenuCategoryDetailView,MenuCategoryDestroyView, MenuCategoryUpdateView,
    MenuCategoryListView, MenuCategoryCreateView,
    
    MenuItemListCreateView, MenuItemDetailView, MenuItemUpdateView, MenuItemDestroyView,
    
    NearestMenuView,
)

urlpatterns = [
    #Restaurant Urls
    path('restaurants/', RestaurantListView.as_view(), name='restaurant-list'),
    path('restaurants/create/', CreateRestaurantView.as_view(), name='restaurant-create'),
    path('restaurants/<uuid:pk>/', RestaurantDetailView.as_view(), name='restaurant-detail'), 
    path('restaurants/<uuid:pk>/update/', RestaurantUpdateView.as_view(), name='restaurant-update'),
    path('restaurants/<uuid:pk>/delete/', RestaurantDestroyView.as_view(), name='restaurant-delete'),

    # Category Urls
    path('restaurants/<uuid:restaurant_pk>/categories/', MenuCategoryListView.as_view(), name='category-list'),
    path('restaurants/<uuid:restaurant_pk>/categories/create/', MenuCategoryCreateView.as_view(), name='category-create'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:pk>/', MenuCategoryDetailView.as_view(), name='category-detail'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:pk>/update/', MenuCategoryUpdateView.as_view(), name='category-update'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:pk>/delete/', MenuCategoryDestroyView.as_view(), name='category-delete'),
    
    #Item Urls
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/', MenuItemListCreateView.as_view(), name='item-list-create'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/', MenuItemDetailView.as_view(), name='item-detail'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/update/',MenuItemUpdateView.as_view(),name='item-update'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/delete/', MenuItemDestroyView.as_view(), name='item-delete'),
    
    # Geolocation-based Menu
    path('menu/', NearestMenuView.as_view(), name='nearest-menu'),
]