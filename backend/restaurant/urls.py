from django.urls import path
from .views import (
    RestaurantListView, RestaurantDetailView, RestaurantUpdateView,
    CreateRestaurantView, RestaurantDestroyView, RestaurantViewCounterView,
    MenuCategoryDetailView, MenuCategoryDestroyView, MenuCategoryUpdateView,
    MenuCategoryListView, MenuCategoryCreateView,
    MenuItemListCreateView, MenuItemDetailView, MenuItemUpdateView, MenuItemDestroyView,
    AllRestaurantItemsView, ReviewListCreateView,
    TableQRListView, TableQRDetailView, ResolveQRView
)

urlpatterns = [
    # Restaurant Urls
    path('restaurants/', RestaurantListView.as_view(), name='restaurant-list'),
    path('restaurants/create/', CreateRestaurantView.as_view(), name='restaurant-create'),
    path('restaurants/<str:pk>/', RestaurantDetailView.as_view(), name='restaurant-detail'), 
    path('restaurants/<str:pk>/view/', RestaurantViewCounterView.as_view(), name='restaurant-view-counter'),
    path('restaurants/<str:pk>/update/', RestaurantUpdateView.as_view(), name='restaurant-update'),
    path('restaurants/<str:pk>/delete/', RestaurantDestroyView.as_view(), name='restaurant-delete'),

    # Category Urls
    # Category Urls
    path('restaurants/<uuid:restaurant_pk>/categories/', MenuCategoryListView.as_view(), name='category-list'),
    path('restaurants/<uuid:restaurant_pk>/categories/create/', MenuCategoryCreateView.as_view(), name='category-create'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:pk>/', MenuCategoryDetailView.as_view(), name='category-detail'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:pk>/update/', MenuCategoryUpdateView.as_view(), name='category-update'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:pk>/delete/', MenuCategoryDestroyView.as_view(), name='category-delete'),

    # Category Urls (Short ID Support)
    path('restaurants/<str:restaurant_pk>/categories/', MenuCategoryListView.as_view(), name='category-list-short'),
    path('restaurants/<str:restaurant_pk>/categories/create/', MenuCategoryCreateView.as_view(), name='category-create-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:pk>/', MenuCategoryDetailView.as_view(), name='category-detail-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:pk>/update/', MenuCategoryUpdateView.as_view(), name='category-update-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:pk>/delete/', MenuCategoryDestroyView.as_view(), name='category-delete-short'),
    
    # Item Urls
    path('restaurants/<uuid:restaurant_pk>/items/', AllRestaurantItemsView.as_view(), name='all-restaurant-items'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/', MenuItemListCreateView.as_view(), name='item-list-create'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/', MenuItemDetailView.as_view(), name='item-detail'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/update/', MenuItemUpdateView.as_view(), name='item-update'),
    path('restaurants/<uuid:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/delete/', MenuItemDestroyView.as_view(), name='item-delete'),

    #Item Urls (Short ID Support)
    path('restaurants/<str:restaurant_pk>/items/', AllRestaurantItemsView.as_view(), name='all-restaurant-items-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:category_pk>/items/', MenuItemListCreateView.as_view(), name='item-list-create-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/', MenuItemDetailView.as_view(), name='item-detail-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/update/',MenuItemUpdateView.as_view(),name='item-update-short'),
    path('restaurants/<str:restaurant_pk>/categories/<int:category_pk>/items/<int:pk>/delete/', MenuItemDestroyView.as_view(), name='item-delete-short'),
    
    # Review Urls
    path('items/<int:item_pk>/reviews/', ReviewListCreateView.as_view(), name='review-list-create'),

    # Dynamic QR Mapping
    path('qrs/', TableQRListView.as_view(), name='qr-list'),
    path('qrs/<int:pk>/', TableQRDetailView.as_view(), name='qr-detail'),
    path('qrs/resolve/<str:code>/', ResolveQRView.as_view(), name='qr-resolve'),
]