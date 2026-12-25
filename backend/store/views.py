from django.shortcuts import render
from django.http import JsonResponse
from rest_framework import generics,status
from .models import Product,Category,Order,OrderItem
from .serializers import ProductSerializer,RegistrationSerializer,categorySerializer,profileSerializer,OrderSerializer
from django.contrib.auth.models import User
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter,OrderingFilter
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from django.db import transaction
from decimal import Decimal
import razorpay
import requests
from django.conf import settings

def get_razorpay_client():
    """
    Create a fresh Razorpay client with retries enabled and Connection: close
    so idle/stale keep-alive sockets don't raise RemoteDisconnected errors.
    """
    key_id = (settings.RAZORPAY_KEY_ID or '').strip()
    key_secret = (settings.RAZORPAY_KEY_SECRET or '').strip()
    session = requests.Session()
    session.headers.update({'Connection': 'close'})
    rzp_client = razorpay.Client(
        session=session,
        auth=(key_id, key_secret),
        max_retries=3,
    )
    rzp_client.retry_enabled = True
    return rzp_client, session


def _razorpay_key_mode():
    key_id = (settings.RAZORPAY_KEY_ID or '').strip()
    if key_id.startswith('rzp_test_'):
        return 'test'
    if key_id.startswith('rzp_live_'):
        return 'live'
    return 'unknown'

# Create your views here.
def home(request):
    data = {
        'message':'Welcome to the Ecommerce Store'
    }
    return JsonResponse(data)

class productView(generics.ListCreateAPIView):
    queryset=Product.objects.all()
    serializer_class=ProductSerializer 
    filter_backends=[DjangoFilterBackend,SearchFilter,OrderingFilter]
    filterset_fields=['category'] 
    search_fields=['p_name']
    ordering_fields=['p_price']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [AllowAny()]

class productDetaiView(generics.RetrieveAPIView):
    queryset=Product.objects.all()
    serializer_class=ProductSerializer 

class registerView(generics.CreateAPIView):
    queryset=User.objects.all()
    serializer_class=RegistrationSerializer 

class categoryView(generics.ListCreateAPIView):
    queryset=Category.objects.all()
    serializer_class=categorySerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [AllowAny()]

class profileView(generics.RetrieveUpdateAPIView):
    serializer_class=profileSerializer
    permission_classes=[IsAuthenticated]

    def get_object(self):
        return self.request.user.profile


class MyOrdersView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects
            .filter(user=self.request.user)
            .prefetch_related('items__product')
            .order_by('-created_at')
        )


class PlaceOrderView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def post(self, request):
        data = request.data
        items = data.get('items', [])

        if not items:
            return Response(
                {"error": "Cart is empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Only allow COD through this endpoint
            if data.get('payment_method') != 'cod':
                return Response(
                    {"error": "Use Razorpay API for online payments"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            with transaction.atomic():

                total = Decimal('0.00')
                order_items = []

                # Validate products first
                for item in items:
                    product = Product.objects.select_for_update().get(
                        id=item['product']
                    )

                    quantity = int(item['quantity'])

                    if quantity < 1:
                        raise ValueError("Invalid quantity")

                    if product.stock < quantity:
                        raise ValueError(
                            f"Not enough stock for {product.p_name}"
                        )

                    total += Decimal(product.p_price) * quantity

                    order_items.append((product, quantity))

                # Create order
                order = Order.objects.create(
                    user=request.user,
                    full_name=data['full_name'],
                    email=data['email'],
                    phone=data['phone'],
                    address=data['address'],
                    city=data['city'],
                    pincode=data['pincode'],
                    total_amount=total,
                    payment_method='cod',
                    payment_status='pending',
                    status='confirmed'
                )

                # Create order items and reduce stock
                for product, quantity in order_items:

                    OrderItem.objects.create(
                        order=order,
                        product=product,
                        quantity=quantity,
                        price=product.p_price
                    )

                    product.stock -= quantity
                    product.save(update_fields=['stock'])

            return Response({
                "message": "COD order placed successfully",
                "order_id": order.id,
                "total_amount": str(order.total_amount),
                "payment_status": order.payment_status
            }, status=status.HTTP_201_CREATED)

        except (ValueError, KeyError, Product.DoesNotExist) as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )


class CreateRazorpayOrderView(generics.GenericAPIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        data = request.data
        items = data.get('items', [])

        if not items:
            return Response(
                {"error": "Cart is empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        key_id = (settings.RAZORPAY_KEY_ID or '').strip()
        key_secret = (settings.RAZORPAY_KEY_SECRET or '').strip()
        if not key_id or not key_secret:
            return Response(
                {"error": "Razorpay API keys are not configured on the server."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        order = None
        try:
            with transaction.atomic():
                total = Decimal('0.00')
                order_items = []

                # 1. Validate products and calculate total
                for item in items:
                    product = Product.objects.get(id=item['product'])

                    quantity = int(item['quantity'])

                    if quantity < 1:
                        raise ValueError("Invalid quantity")

                    if product.stock < quantity:
                        raise ValueError(
                            f"Not enough stock for {product.p_name}"
                        )

                    total += Decimal(product.p_price) * quantity

                    order_items.append((product, quantity))

                # 2. Create Django order
                order = Order.objects.create(
                    user=request.user,
                    full_name=data['full_name'],
                    email=data['email'],
                    phone=data['phone'],
                    address=data['address'],
                    city=data['city'],
                    pincode=data['pincode'],
                    total_amount=total,
                    payment_method='online',
                    payment_status='pending',
                    status='pending'
                )

                # 3. Create order items
                for product, quantity in order_items:
                    OrderItem.objects.create(
                        order=order,
                        product=product,
                        quantity=quantity,
                        price=product.p_price
                    )

            # 4. Convert rupees to paise
            amount_paise = int(total * 100)

            # 5. Create Razorpay order outside DB transaction using a fresh resilient session
            rzp_client, session = get_razorpay_client()
            try:
                razorpay_order = rzp_client.order.create(
                    {
                        'amount': amount_paise,
                        'currency': 'INR',
                        'receipt': f'order_{order.id}'
                    },
                    timeout=15,
                )
            finally:
                session.close()

            # 6. Save Razorpay order ID
            order.razorpay_order_id = razorpay_order['id']
            order.save(update_fields=['razorpay_order_id'])

            # 7. Send response to frontend
            return Response(
                {
                    "message": "Razorpay order created successfully",
                    "order_id": order.id,
                    "razorpay_order_id": razorpay_order['id'],
                    "razorpay_key": key_id,
                    "amount": amount_paise,
                    "currency": "INR"
                },
                status=status.HTTP_201_CREATED
            )

        except (ValueError, KeyError, Product.DoesNotExist) as error:
            if order and not order.razorpay_order_id:
                order.delete()
            return Response(
                {"error": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        except (requests.exceptions.ConnectionError, requests.exceptions.Timeout) as error:
            if order and not order.razorpay_order_id:
                order.delete()
            print("RAZORPAY CONNECTION ERROR:", repr(error))

            response_data = {
                "error": "Could not connect to Razorpay. Please check your internet connection and try again."
            }
            if settings.DEBUG:
                response_data["details"] = str(error)

            return Response(
                response_data,
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        except razorpay.errors.BadRequestError as error:
            if order and not order.razorpay_order_id:
                order.delete()
            key_mode = _razorpay_key_mode()
            print(f"RAZORPAY BAD REQUEST (mode={key_mode}):", repr(error))

            msg = str(error)
            if msg == "Access Denied":
                msg = (
                    f"Razorpay Access Denied (server key mode: {key_mode}). "
                    "Verify the Railway RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET match an active "
                    "Razorpay Test Mode key pair (not revoked/old), confirm IP whitelist is "
                    "turned off in that exact Razorpay account (wait 1–2 min after toggling), "
                    "or use Cash on Delivery while resolving Razorpay account restrictions."
                )

            return Response(
                {"error": msg},
                status=status.HTTP_400_BAD_REQUEST
            )

        except (razorpay.errors.GatewayError, razorpay.errors.ServerError) as error:
            if order and not order.razorpay_order_id:
                order.delete()
            key_mode = _razorpay_key_mode()
            print(f"RAZORPAY SERVER/GATEWAY ERROR (mode={key_mode}):", repr(error))
            return Response(
                {"error": str(error) or "Razorpay service is temporarily unavailable."},
                status=status.HTTP_502_BAD_GATEWAY
            )

        except Exception as error:
            if order and not order.razorpay_order_id:
                order.delete()
            print("RAZORPAY ERROR:", repr(error))

            response_data = {"error": "Unable to create Razorpay order"}
            if settings.DEBUG:
                response_data["details"] = str(error)

            return Response(
                response_data,
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class VerifyRazorpayPaymentView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_signature = request.data.get('razorpay_signature')

        if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature]):
            return Response(
                {"error": "Missing Razorpay payment details"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            order = Order.objects.get(
                razorpay_order_id=razorpay_order_id,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        if order.payment_status == 'paid':
            return Response({
                "message": "Payment already verified",
                "order_id": order.id,
                "payment_status": order.payment_status,
                "status": order.status
            }, status=status.HTTP_200_OK)

        rzp_client, session = get_razorpay_client()
        try:
            rzp_client.utility.verify_payment_signature({
                'razorpay_order_id': razorpay_order_id,
                'razorpay_payment_id': razorpay_payment_id,
                'razorpay_signature': razorpay_signature
            })
        except razorpay.errors.SignatureVerificationError:
            order.payment_status = 'failed'
            order.save(update_fields=['payment_status'])
            return Response(
                {"error": "Payment signature verification failed"},
                status=status.HTTP_400_BAD_REQUEST
            )
        finally:
            session.close()

        try:
            with transaction.atomic():
                order = Order.objects.select_for_update().get(pk=order.pk)
                if order.payment_status == 'paid':
                    return Response({
                        "message": "Payment already verified",
                        "order_id": order.id,
                        "payment_status": order.payment_status,
                        "status": order.status
                    }, status=status.HTTP_200_OK)

                for item in order.items.all():
                    product = Product.objects.select_for_update().get(pk=item.product_id)
                    if product.stock < item.quantity:
                        raise ValueError(f"Not enough stock for {product.p_name}")
                    product.stock -= item.quantity
                    product.save(update_fields=['stock'])

                order.razorpay_payment_id = razorpay_payment_id
                order.razorpay_signature = razorpay_signature
                order.payment_status = 'paid'
                order.status = 'confirmed'
                order.save(update_fields=[
                    'razorpay_payment_id',
                    'razorpay_signature',
                    'payment_status',
                    'status'
                ])
        except ValueError as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response({
            "message": "Payment verified and order confirmed successfully",
            "order_id": order.id,
            "payment_status": order.payment_status,
            "status": order.status
        }, status=status.HTTP_200_OK)
