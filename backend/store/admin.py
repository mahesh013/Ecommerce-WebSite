from django.contrib import admin
from .models import Collection, CustomerProfile, Offer, Product

@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'phone', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'phone')

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('product_code', 'name', 'category', 'price', 'stock', 'is_active', 'details_verified')
    list_filter = ('category', 'is_active', 'details_verified')
    search_fields = ('product_code', 'name')

@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'display_order')
    list_filter = ('is_active',)
    search_fields = ('name', 'slug')
    filter_horizontal = ('products',)

@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ('title', 'discount_type', 'value', 'is_active', 'starts_at', 'ends_at')
    list_filter = ('discount_type', 'is_active')
    filter_horizontal = ('collections',)
