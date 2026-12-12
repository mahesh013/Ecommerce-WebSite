from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.text import slugify
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.viewsets import ModelViewSet
from django.db.models import Q
from .models import Collection, Offer, Product, CustomerProfile
from .permissions import StaffWriteOrReadOnly
from .serializers import CollectionSerializer, OfferSerializer, ProductSerializer, SignupSerializer

User = get_user_model()


def user_payload(user):
    profile = getattr(user, 'customer_profile', None)
    return {
        'id': user.id,
        'email': user.email,
        'fullName': user.get_full_name() or user.email,
        'phone': profile.phone if profile else '',
        'isAdmin': bool(user.is_staff),
    }


@ensure_csrf_cookie
@api_view(['GET'])
@permission_classes([AllowAny])
def csrf_cookie(request):
    return Response({'detail': 'CSRF cookie ready.'})


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def customer_signup(request):
    serializer = SignupSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
        with transaction.atomic():
            user = serializer.save()
    except IntegrityError:
        return Response({'detail': 'An account with this email already exists.'}, status=status.HTTP_409_CONFLICT)
    login(request, user)
    return Response({'user': user_payload(user)}, status=status.HTTP_201_CREATED)


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def customer_login(request):
    email = str(request.data.get('email', '')).strip().lower()
    password = request.data.get('password', '')
    user = authenticate(request, username=email, password=password)
    if user is None or user.is_staff:
        return Response({'detail': 'Email or password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
    login(request, user)
    return Response({'user': user_payload(user)})


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def admin_login(request):
    identity = str(request.data.get('username', request.data.get('email', ''))).strip()
    email = identity.lower()
    password = request.data.get('password', '')
    user = authenticate(request, username=email, password=password)
    if user is None and identity:
        from django.contrib.auth import get_user_model
        candidate = get_user_model().objects.filter(username=identity).first()
        if candidate and candidate.check_password(password):
            user = candidate
    if user is None or not user.is_staff:
        return Response({'detail': 'Admin email or password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
    login(request, user)
    return Response({'user': user_payload(user)})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response({'user': user_payload(request.user)})


@csrf_protect
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_user(request):
    logout(request)
    return Response(status=status.HTTP_204_NO_CONTENT)


@csrf_protect
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    user = request.user
    full_name = request.data.get('fullName')
    phone = request.data.get('phone')
    if full_name is not None:
        user.first_name = str(full_name).strip()[:150]
        user.save(update_fields=['first_name'])
    profile, _ = CustomerProfile.objects.get_or_create(user=user)
    if phone is not None:
        profile.phone = str(phone).strip()[:20]
        profile.save(update_fields=['phone'])
    return Response({'user': user_payload(user)})


class ProductViewSet(ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [StaffWriteOrReadOnly]

    def get_queryset(self):
        queryset = Product.objects.all()
        if not self.request.user.is_staff:
            queryset = queryset.filter(is_active=True)
        search = self.request.query_params.get('search')
        category = self.request.query_params.get('category')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(category__icontains=search) |
                Q(color__icontains=search) | Q(motif__icontains=search) | Q(border__icontains=search)
            )
        if category:
            queryset = queryset.filter(category=category)
        return queryset

    def perform_create(self, serializer):
        import secrets
        code = f'VY-YP-{secrets.token_hex(3).upper()}'
        serializer.save(product_code=code)


class CollectionViewSet(ModelViewSet):
    serializer_class = CollectionSerializer
    permission_classes = [StaffWriteOrReadOnly]

    def get_queryset(self):
        queryset = Collection.objects.prefetch_related('products')
        if not self.request.user.is_staff:
            queryset = queryset.filter(is_active=True)
        return queryset

    def perform_create(self, serializer):
        name = serializer.validated_data['name']
        base = slugify(name) or 'collection'
        slug = base
        suffix = 2
        while Collection.objects.filter(slug=slug).exists():
            slug = f'{base[:108]}-{suffix}'
            suffix += 1
        serializer.save(slug=slug)


class OfferViewSet(ModelViewSet):
    serializer_class = OfferSerializer
    permission_classes = [StaffWriteOrReadOnly]

    def get_queryset(self):
        queryset = Offer.objects.prefetch_related('collections')
        if not self.request.user.is_staff:
            now = timezone.now()
            queryset = queryset.filter(is_active=True).filter(
                Q(starts_at__isnull=True) | Q(starts_at__lte=now),
                Q(ends_at__isnull=True) | Q(ends_at__gte=now),
            )
        return queryset
