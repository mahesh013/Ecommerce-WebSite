from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.db import IntegrityError, transaction
from decimal import Decimal, InvalidOperation
import base64
import hashlib
import hmac
import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request as UrlRequest, urlopen
import uuid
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
from .models import Collection, Offer, Product, CustomerProfile, Order, OrderItem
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


def razorpay_request(path, payload=None):
    key_id = os.getenv('RAZORPAY_KEY_ID', '')
    key_secret = os.getenv('RAZORPAY_KEY_SECRET', '')
    if not key_id or not key_secret:
        return None, 'Online payments are not configured yet.'
    token = base64.b64encode(f'{key_id}:{key_secret}'.encode()).decode()
    request = UrlRequest(
        f'https://api.razorpay.com/v1/{path}',
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={'Authorization': f'Basic {token}', 'Content-Type': 'application/json'},
        method='POST' if payload is not None else 'GET',
    )
    try:
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read()), None
    except (HTTPError, URLError, TimeoutError, ValueError):
        return None, 'Payment service is temporarily unavailable.'


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def create_checkout_order(request):
    data = request.data
    fields = ('name', 'email', 'phone', 'addressLine1', 'city', 'state', 'postalCode')
    if any(not str(data.get(field, '')).strip() for field in fields):
        return Response({'detail': 'Complete all required delivery and contact fields.'}, status=400)
    lines = data.get('items')
    if not isinstance(lines, list) or not lines or len(lines) > 30:
        return Response({'detail': 'Your cart is empty or invalid.'}, status=400)
    key_id = os.getenv('RAZORPAY_KEY_ID', '')
    if not key_id or not os.getenv('RAZORPAY_KEY_SECRET', ''):
        return Response({'detail': 'Online payments are not configured yet.'}, status=503)
    quantities = {}
    try:
        for line in lines:
            product_id = int(line['productId'])
            quantity = int(line['quantity'])
            if quantity < 1 or quantity > 10:
                raise ValueError
            quantities[product_id] = quantities.get(product_id, 0) + quantity
        products = list(Product.objects.filter(id__in=quantities, is_active=True))
        if len(products) != len(quantities):
            return Response({'detail': 'One or more sarees are no longer available.'}, status=409)
        if any(product.stock < quantities[product.id] for product in products):
            return Response({'detail': 'Cart quantity exceeds available stock.'}, status=409)
        subtotal = sum((product.price * quantities[product.id] for product in products), Decimal('0'))
    except (KeyError, TypeError, ValueError, InvalidOperation):
        return Response({'detail': 'Your cart contains invalid items.'}, status=400)
    receipt = uuid.uuid4().hex[:32]
    gateway_order, error = razorpay_request('orders', {
        'amount': int(subtotal * 100), 'currency': 'INR', 'receipt': receipt,
    })
    if error:
        return Response({'detail': error}, status=502)
    order = Order.objects.create(
        number=uuid.UUID(receipt), user=request.user if request.user.is_authenticated else None,
        customer_name=str(data['name']).strip()[:150], email=str(data['email']).strip().lower(),
        phone=str(data['phone']).strip()[:20], address_line1=str(data['addressLine1']).strip()[:200],
        address_line2=str(data.get('addressLine2', '')).strip()[:200],
        city=str(data['city']).strip()[:100], state=str(data['state']).strip()[:100],
        postal_code=str(data['postalCode']).strip()[:10], subtotal=subtotal, total=subtotal,
        razorpay_order_id=gateway_order['id'],
    )
    OrderItem.objects.bulk_create([
        OrderItem(order=order, product=product, product_name=product.name,
                  product_code=product.product_code, unit_price=product.price,
                  quantity=quantities[product.id])
        for product in products
    ])
    return Response({
        'orderNumber': str(order.number), 'gatewayOrderId': gateway_order['id'],
        'amount': gateway_order['amount'], 'currency': gateway_order['currency'],
        'keyId': key_id,
    }, status=201)


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def verify_checkout_payment(request):
    gateway_order_id = str(request.data.get('razorpay_order_id', ''))
    payment_id = str(request.data.get('razorpay_payment_id', ''))
    signature = str(request.data.get('razorpay_signature', ''))
    order = Order.objects.filter(razorpay_order_id=gateway_order_id).first()
    if not order or not payment_id or not signature:
        return Response({'detail': 'Payment details are invalid.'}, status=400)
    secret = os.getenv('RAZORPAY_KEY_SECRET', '')
    expected = hmac.new(secret.encode(), f'{gateway_order_id}|{payment_id}'.encode(), hashlib.sha256).hexdigest()
    if not secret or not hmac.compare_digest(expected, signature):
        return Response({'detail': 'Payment verification failed.'}, status=400)
    payment, error = razorpay_request(f'payments/{payment_id}')
    if error or payment.get('order_id') != gateway_order_id or payment.get('status') != 'captured':
        return Response({'detail': 'Payment is not confirmed yet. Contact support if your account was charged.'}, status=409)
    if int(payment.get('amount', 0)) != int(order.total * 100):
        return Response({'detail': 'Payment amount does not match this order.'}, status=409)
    with transaction.atomic():
        order = Order.objects.select_for_update().get(pk=order.pk)
        if order.status != Order.Status.PAID:
            order.status = Order.Status.PAID
            order.razorpay_payment_id = payment_id
            order.save(update_fields=['status', 'razorpay_payment_id', 'updated_at'])
            for item in order.items.select_related('product'):
                if item.product and item.product.stock >= item.quantity:
                    item.product.stock -= item.quantity
                    item.product.save(update_fields=['stock'])
    return Response({'orderNumber': str(order.number), 'status': order.status})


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
