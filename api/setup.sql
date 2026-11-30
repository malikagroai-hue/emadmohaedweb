-- ============================================================
-- api/setup.sql — إنشاء جدول الطلاب يدوياً (اختياري)
-- ملاحظة: الملف api/db.php ينشئ هذا الجدول تلقائياً عند أول استخدام،
-- لذا لا حاجة لتنفيذ هذا الملف إلا إذا أردت إنشاءه يدوياً من phpMyAdmin.
-- ============================================================

CREATE TABLE IF NOT EXISTS students (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    grade1 DECIMAL(5,2) NOT NULL,
    grade2 DECIMAL(5,2) NOT NULL,
    grade3 DECIMAL(5,2) NOT NULL,
    attendance DECIMAL(5,2) NOT NULL,
    average DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
