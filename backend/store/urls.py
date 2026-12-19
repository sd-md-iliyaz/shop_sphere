from django.urls import path
from .views import home,productView,productDetaiView,registerView,categoryView,profileView,MyOrdersView,PlaceOrderView,CreateRazorpayOrderView,VerifyRazorpayPaymentView
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView

urlpatterns = [
    path('',home,name='home'),
    path('products/',productView.as_view()),
    path('products/<int:pk>/',productDetaiView.as_view()),
    path('register/',registerView.as_view()),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('categories/',categoryView.as_view()),
    path('profile/',profileView.as_view()),
    path('orders/',MyOrdersView.as_view(),name='my_orders'),
    path('orders/place/',PlaceOrderView.as_view(),name='place_order'),
    path('create-razorpay-order/',CreateRazorpayOrderView.as_view(), name='create-razorpay-order'),
    path('verify-razorpay-payment/',VerifyRazorpayPaymentView.as_view(), name='verify-razorpay-payment'),

]