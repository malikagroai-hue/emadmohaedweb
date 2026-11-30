<?php
/**
 * api/db.php — ملف الاتصال المشترك بقاعدة البيانات
 * ينشئ جدول الطلاب تلقائياً عند أول استخدام، ويرسل الردود بصيغة JSON.
 */

require_once __DIR__ . '/config.php';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

/** إنشاء اتصال بقاعدة البيانات والتأكد من وجود الجدول */
function getDbConnection(): mysqli
{
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    $conn->set_charset('utf8mb4');
    ensureStudentsTable($conn);
    return $conn;
}

/** إنشاء جدول الطلاب إذا لم يكن موجوداً (بدون الحاجة لاستيراد SQL يدوياً) */
function ensureStudentsTable(mysqli $conn): void
{
    $conn->query("
        CREATE TABLE IF NOT EXISTS students (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            grade1 DECIMAL(5,2) NOT NULL,
            grade2 DECIMAL(5,2) NOT NULL,
            grade3 DECIMAL(5,2) NOT NULL,
            attendance DECIMAL(5,2) NOT NULL,
            average DECIMAL(5,2) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

/** إرسال رد JSON موحد ثم إنهاء السكربت */
function sendJson(bool $success, array $payload = []): void
{
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(
        array_merge(['success' => $success], $payload),
        JSON_UNESCAPED_UNICODE
    );
    exit;
}
