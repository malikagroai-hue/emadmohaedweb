<?php
/**
 * api/save_student.php — حفظ طالب جديد في قاعدة البيانات
 * يستقبل بيانات JSON من الواجهة (main.js) ويتحقق منها قبل الحفظ.
 */

require_once __DIR__ . '/db.php';

try {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        sendJson(false, ['message' => 'صيغة البيانات المرسلة غير صحيحة']);
    }

    // التحقق من الاسم
    $name = trim((string)($input['name'] ?? ''));
    if ($name === '' || mb_strlen($name) > 120) {
        sendJson(false, ['message' => 'اسم الطالب غير صالح']);
    }

    // التحقق من الدرجات ونسبة الحضور (أرقام بين 0 و 100)
    $fields = [];
    foreach (['grade1', 'grade2', 'grade3', 'attendance'] as $field) {
        $value = filter_var($input[$field] ?? null, FILTER_VALIDATE_FLOAT);
        if ($value === false || $value < 0 || $value > 100) {
            sendJson(false, ['message' => "قيمة غير صالحة للحقل: {$field}"]);
        }
        $fields[$field] = $value;
    }

    // التحقق من المتوسط
    $average = filter_var($input['average'] ?? null, FILTER_VALIDATE_FLOAT);
    if ($average === false || $average < 0 || $average > 100) {
        sendJson(false, ['message' => 'قيمة المتوسط غير صالحة']);
    }

    // الحفظ في قاعدة البيانات
    $conn = getDbConnection();
    $stmt = $conn->prepare(
        'INSERT INTO students (name, grade1, grade2, grade3, attendance, average)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->bind_param(
        'sddddd',
        $name,
        $fields['grade1'],
        $fields['grade2'],
        $fields['grade3'],
        $fields['attendance'],
        $average
    );
    $stmt->execute();

    sendJson(true, ['id' => $conn->insert_id]);
} catch (Throwable $e) {
    http_response_code(500);
    sendJson(false, ['message' => 'تعذر الحفظ في قاعدة البيانات']);
}
