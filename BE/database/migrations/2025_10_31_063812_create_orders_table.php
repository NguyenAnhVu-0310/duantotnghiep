<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // Kiểm tra nếu bảng chưa tồn tại
        if (!Schema::hasTable('orders')) {
            Schema::create('orders', function (Blueprint $table) {
                $table->id();
                $table->string('order_code')->unique();
                $table->string('customer_name');
                $table->string('customer_phone');
                $table->string('customer_email')->nullable();
                $table->enum('delivery_method', ['home', 'store'])->default('store');
                $table->unsignedBigInteger('store_id')->nullable();
                $table->text('shipping_address')->nullable();
                $table->text('note')->nullable();
                $table->enum('payment_method', ['store', 'cod'])->default('store');
                $table->enum('status', ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'])->default('pending');
                $table->decimal('total_amount', 15, 2);
                $table->timestamps();
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('orders');
    }
};