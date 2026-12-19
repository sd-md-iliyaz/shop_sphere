from django.db import models
from django.contrib.auth.models import User
from django.dispatch import receiver
from django.db.models.signals import post_save

# Create your models here.
class Category(models.Model):
    c_name=models.CharField(max_length=100)

    class Meta:
        verbose_name_plural='categories'

    def __str__(self):
        return self.c_name

class Product(models.Model):
    p_name=models.CharField(max_length=100)
    p_price=models.IntegerField()
    p_image=models.ImageField(upload_to='products/')
    description=models.TextField(max_length=600)
    stock=models.IntegerField()
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)
    category=models.ForeignKey(Category , on_delete=models.CASCADE , related_name='products')
    rating=models.DecimalField(max_digits=2 , decimal_places=1 , default=0 )

    def __str__(self):
        return self.p_name

class Profile(models.Model):
    user=models.OneToOneField(User,on_delete=models.CASCADE,related_name='profile',null=True,blank=True)
    phone=models.CharField(max_length=15,blank=True)
    address=models.TextField(max_length=1000,blank=True)

    def __str__(self):
        return self.user.username

@receiver(post_save , sender=User )
def create_profile( sender , instance , created , **kwargs):
    if created:
        Profile.objects.create(user=instance)

PAYMENT_METHOD=[('cod','Cash On Delivary'),('online','Online Payment'),]
PAYMENT_STATUS=[('pending','Pending'),('failed','Failed'),('paid','Paid'),]
STATUS=[('pending','Pending'),('confirmed','Confirmed'),('shipped','Shipped'),('delivered','Delivered'),('cancelled','Cancelled')]
class Order(models.Model):
    user=models.ForeignKey(User,on_delete=models.CASCADE)
    full_name=models.CharField(max_length=100)
    email=models.EmailField(max_length=254)
    phone=models.CharField(max_length=15,blank=True)
    address=models.TextField()
    city=models.CharField(max_length=100)
    pincode=models.CharField(max_length=10)
    total_amount=models.DecimalField(max_digits=10,decimal_places=2)
    payment_method=models.CharField(max_length=20,choices=PAYMENT_METHOD,default='cod')
    payment_status=models.CharField(max_length=20,default='pending',choices=PAYMENT_STATUS)
    status=models.CharField(max_length=20,default='pending',choices=STATUS)
    created_at=models.DateTimeField(auto_now_add=True)
    razorpay_order_id = models.CharField(max_length=100,blank=True,null=True,unique=True)
    razorpay_payment_id = models.CharField(max_length=100,blank=True,null=True)
    razorpay_signature = models.CharField(max_length=255,blank=True,null=True)

    def __str__(self):
        return f"Order {self.id}"

class OrderItem(models.Model):
    order=models.ForeignKey(Order,on_delete=models.CASCADE,related_name='items')
    product=models.ForeignKey(Product,on_delete=models.PROTECT)
    quantity=models.PositiveIntegerField(default=1)
    price=models.DecimalField(max_digits=10,decimal_places=2)
    
    def __str__(self):
        return f"Order {self.order.id} - Product {self.product.p_name}"