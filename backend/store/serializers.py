from rest_framework import serializers
from .models import Product,Category,Profile,Order,OrderItem
from django.contrib.auth.models import User

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model=Product
        fields='__all__'

class categorySerializer(serializers.ModelSerializer):
    class Meta:
        model=Category
        fields='__all__'

class RegistrationSerializer(serializers.ModelSerializer):
    password=serializers.CharField(write_only=True,min_length=8)
    confirmPassword=serializers.CharField(write_only=True,min_length=8)
    phone=serializers.CharField(write_only=True,required=False)
    address=serializers.CharField(write_only=True,required=False)
    email=serializers.CharField(required=True)

    class Meta:
        model=User
        fields=['username','email','password','confirmPassword','phone','address',]

    def validate(self,data):
        if(data['password'] != data['confirmPassword']):
            raise serializers.ValidationError({'confirmPassword':'passwords did not match.'})
        return data

    def create(self,validated_data):
        phone=validated_data.pop('phone','')
        address=validated_data.pop('address','')
        confirmPassword=validated_data.pop('confirmPassword')

        user = User.objects.create_user(**validated_data)
        profile=user.profile
        profile.phone=phone
        profile.address=address
        profile.save()

        return user

class userSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['username','email','date_joined']
class profileSerializer(serializers.ModelSerializer):
    user=userSerializer(read_only=True)

    class Meta:
        model=Profile
        fields=['id','user','phone','address']

class OrderItemSerializer(serializers.ModelSerializer):
    product_name=serializers.CharField(source='product.p_name',read_only=True)
    class Meta:
        model=OrderItem
        fields=['id','product','product_name','quantity','price']
        read_only_fields=['price']
class OrderSerializer(serializers.ModelSerializer):
    items=OrderItemSerializer(many=True , read_only=True)
    class Meta:
        model=Order
        fields='__all__'
        read_only_fields = [
            'user',
            'total_amount',
            'payment_status',
            'status',
            'created_at'
        ]

