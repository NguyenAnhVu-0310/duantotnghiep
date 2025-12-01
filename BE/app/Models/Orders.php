<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Payment;
class Orders extends Model  // ⚠️ Đổi từ Orders thành Order
{
    use HasFactory;

    protected $table = 'orders';  // ✅ Thêm dòng này để chỉ định tên bảng

    protected $fillable = [
        'order_code',
        'customer_name',
        'customer_phone',
        'customer_email',
        'delivery_method',
        'store_id',
        'shipping_address',
        'note',
        'payment_method',
        'status',
        'total_amount',
    ];

    public function items()
    {
        return $this->hasMany(OrderItem::class, 'order_id');
    }

    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($order) {
            if (empty($order->order_code)) {
                $order->order_code = 'ORD-' . date('Ymd') . '-' . strtoupper(uniqid());
            }
        });
    }
}
