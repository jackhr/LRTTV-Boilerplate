<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('analytics_daily_metrics', function (Blueprint $table) {
            $table->id();
            $table->date('snapshot_date');
            $table->unsignedInteger('order_requests_count')->default(0);
            $table->unsignedInteger('new_customers_count')->default(0);
            $table->unsignedInteger('active_vehicles_count')->default(0);
            $table->decimal('revenue_usd', 12, 2)->default(0);
            $table->decimal('growth_rate_pct', 7, 2)->default(0);
            $table->unsignedInteger('unique_visitors_count')->default(0);
            $table->unsignedInteger('mobile_visitors_count')->default(0);
            $table->unsignedInteger('desktop_visitors_count')->default(0);
            $table->unsignedInteger('page_views_count')->default(0);
            $table->json('metadata')->nullable();
            $table->dateTime('captured_at')->nullable();
            $table->timestamps();
        });

        Schema::create('visitor_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('visitor_id', 36);
            $table->string('session_id', 36)->unique();
            $table->dateTime('first_seen_at');
            $table->dateTime('last_seen_at');
            $table->string('entry_path')->nullable();
            $table->string('entry_referrer', 1024)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->string('device_type', 16)->default('other');
            $table->boolean('is_bot')->default(false);
            $table->string('os_name', 64)->nullable();
            $table->string('browser_name', 64)->nullable();
            $table->string('language', 16)->nullable();
            $table->string('timezone', 64)->nullable();
            $table->timestamps();

            $table->index(['visitor_id', 'last_seen_at']);
            $table->index(['device_type', 'last_seen_at']);
            $table->index('last_seen_at');
        });

        Schema::create('visitor_page_views', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('visitor_session_id')->nullable();
            $table->string('visitor_id', 36);
            $table->dateTime('visited_at');
            $table->string('route_path');
            $table->text('full_url')->nullable();
            $table->text('query_string')->nullable();
            $table->text('referrer')->nullable();
            $table->text('user_agent')->nullable();
            $table->string('device_type', 16)->default('other');
            $table->boolean('is_bot')->default(false);
            $table->string('os_name', 64)->nullable();
            $table->string('browser_name', 64)->nullable();
            $table->string('language', 16)->nullable();
            $table->string('timezone', 64)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->unsignedSmallInteger('viewport_width')->nullable();
            $table->unsignedSmallInteger('viewport_height')->nullable();
            $table->unsignedSmallInteger('screen_width')->nullable();
            $table->unsignedSmallInteger('screen_height')->nullable();
            $table->string('event_type', 32)->default('page_view');
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index('visitor_session_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visitor_page_views');
        Schema::dropIfExists('visitor_sessions');
        Schema::dropIfExists('analytics_daily_metrics');
    }
};
