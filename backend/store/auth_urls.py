from django.urls import path
from .views import admin_login, csrf_cookie, current_user, customer_login, customer_signup, logout_user, update_profile

urlpatterns = [
    path('csrf/', csrf_cookie, name='csrf-cookie'),
    path('signup/', customer_signup, name='customer-signup'),
    path('customer-login/', customer_login, name='customer-login'),
    path('admin-login/', admin_login, name='admin-login'),
    path('me/', current_user, name='current-user'),
    path('profile/', update_profile, name='update-profile'),
    path('logout/', logout_user, name='logout'),
]
