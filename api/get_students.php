<?php
/**
 * api/get_students.php — قراءة آخر 100 طالب محفوظ في قاعدة البيانات
 * تستدعيه الواجهة عند فتح الصفحة وبعد كل عملية حفظ ناجحة.
 */

require_once __DIR__ . '/db.php';

try {
    $conn = getDbConnection();
    $result = $conn->query(
        'SELECT name, grade1, grade2, grade3, attendance, average, created_at
         FROM students
         ORDER BY id DESC
         LIMIT 100'
    );

    $students = [];
    while ($row = $result->fetch_assoc()) {
        $students[] = $row;
    }

    sendJson(true, ['students' => $students]);
} catch (Throwable $e) {
    http_response_code(500);
    sendJson(false, ['message' => 'قاعدة البيانات غير متاحة حالياً']);
}
