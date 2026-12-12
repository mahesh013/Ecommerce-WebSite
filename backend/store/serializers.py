from django.contrib.auth import get_user_model, password_validation
from django.contrib.auth.password_validation import validate_password
from django.utils.text import slugify
from rest_framework import serializers
from .models import Collection, CustomerProfile, Offer, Product

User = get_user_model()

class SignupSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150, trim_whitespace=True)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False, min_length=8)

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        email = validated_data['email']
        user = User.objects.create_user(
            username=email,
            email=email,
            first_name=validated_data['full_name'],
            password=validated_data['password'],
        )
        CustomerProfile.objects.create(user=user, phone=validated_data.get('phone', ''))
        return user

class ProductSerializer(serializers.ModelSerializer):
    productCode = serializers.CharField(source='product_code', read_only=True)
    image = serializers.SerializerMethodField()
    imageUrl = serializers.URLField(source='image_url', required=False, allow_blank=True, write_only=True)
    imageFile = serializers.ImageField(source='image_file', required=False, allow_null=True, write_only=True)
    detailsVerified = serializers.BooleanField(source='details_verified', required=False)
    craftDetails = serializers.CharField(source='craft_details', required=False, allow_blank=True)
    blousePiece = serializers.CharField(source='blouse_piece', required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = (
            'id', 'productCode', 'name', 'category', 'description', 'price', 'stock',
            'image', 'imageUrl', 'imageFile', 'badge', 'color', 'motif', 'border', 'fabric', 'origin',
            'craftDetails', 'blousePiece', 'detailsVerified', 'is_active',
        )
        read_only_fields = ('id', 'productCode')
        extra_kwargs = {
            'name': {'max_length': 140},
            'category': {'max_length': 80},
            'price': {'min_value': 0},
            'stock': {'min_value': 0},
        }

    def get_image(self, obj):
        if obj.image_file:
            return self.context['request'].build_absolute_uri(obj.image_file.url)
        return obj.image_url

    def validate_imageFile(self, value):
        if value and value.size > 8 * 1024 * 1024:
            raise serializers.ValidationError('Choose an image smaller than 8 MB.')
        return value

class CollectionSerializer(serializers.ModelSerializer):
    coverImageUrl = serializers.SerializerMethodField()
    coverImageLink = serializers.URLField(source='cover_image_url', required=False, allow_blank=True, write_only=True)
    coverImageFile = serializers.ImageField(source='cover_image_file', required=False, allow_null=True, write_only=True)
    productIds = serializers.PrimaryKeyRelatedField(
        source='products', queryset=Product.objects.all(), many=True, required=False, write_only=True,
    )
    products = ProductSerializer(many=True, read_only=True)

    class Meta:
        model = Collection
        fields = (
            'id', 'name', 'slug', 'description', 'coverImageUrl', 'coverImageLink', 'coverImageFile', 'products', 'productIds',
            'is_active', 'display_order',
        )
        read_only_fields = ('id',)
        extra_kwargs = {'slug': {'required': False, 'allow_blank': True}}

    def get_coverImageUrl(self, obj):
        if obj.cover_image_file:
            return self.context['request'].build_absolute_uri(obj.cover_image_file.url)
        return obj.cover_image_url

    def validate_coverImageFile(self, value):
        if value and value.size > 8 * 1024 * 1024:
            raise serializers.ValidationError('Choose an image smaller than 8 MB.')
        return value

    def create(self, validated_data):
        validated_data.setdefault('slug', slugify(validated_data['name']))
        return super().create(validated_data)

class OfferSerializer(serializers.ModelSerializer):
    discountType = serializers.ChoiceField(source='discount_type', choices=Offer.DiscountType.choices)
    startsAt = serializers.DateTimeField(source='starts_at', required=False, allow_null=True)
    endsAt = serializers.DateTimeField(source='ends_at', required=False, allow_null=True)
    collectionIds = serializers.PrimaryKeyRelatedField(
        source='collections', queryset=Collection.objects.all(), many=True, required=False,
    )

    class Meta:
        model = Offer
        fields = (
            'id', 'title', 'description', 'discountType', 'value', 'startsAt', 'endsAt',
            'is_active', 'collectionIds',
        )
        read_only_fields = ('id',)
        extra_kwargs = {'value': {'min_value': 0}}

    def validate(self, attrs):
        discount_type = attrs.get('discount_type', getattr(self.instance, 'discount_type', None))
        value = attrs.get('value', getattr(self.instance, 'value', None))
        if discount_type == Offer.DiscountType.PERCENTAGE and value is not None and value > 100:
            raise serializers.ValidationError({'value': 'Percentage offers cannot exceed 100.'})
        starts_at = attrs.get('starts_at', getattr(self.instance, 'starts_at', None))
        ends_at = attrs.get('ends_at', getattr(self.instance, 'ends_at', None))
        if starts_at and ends_at and ends_at <= starts_at:
            raise serializers.ValidationError({'endsAt': 'End time must be after start time.'})
        return attrs
