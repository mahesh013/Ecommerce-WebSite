from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from store.views import (
    CollectionViewSet, OfferViewSet, ProductViewSet,
    create_checkout_order, verify_checkout_payment,
)

router = DefaultRouter()
router.register('products', ProductViewSet, basename='product')
router.register('collections', CollectionViewSet, basename='collection')
router.register('offers', OfferViewSet, basename='offer')

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/auth/', include('store.auth_urls')),
    path('api/checkout/create/', create_checkout_order),
    path('api/checkout/verify/', verify_checkout_payment),
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
