from django.contrib import admin
from .models import Collection, CustomerProfile, Offer, Product, Order, OrderItem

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


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product', 'product_name', 'product_code', 'unit_price', 'quantity')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('number', 'customer_name', 'email', 'total', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('number', 'customer_name', 'email', 'phone', 'razorpay_payment_id')
    readonly_fields = ('number', 'razorpay_order_id', 'razorpay_payment_id', 'created_at', 'updated_at')
    inlines = (OrderItemInline,)
