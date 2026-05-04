<?php
// ============================================================
//  config.php  —  اتصال قاعدة البيانات
//  ضع هذا الملف في نفس مجلد المشروع
// ============================================================

$host     = "localhost";
$db_name  = "unishare_db";
$username = "root";       // اسم مستخدم phpMyAdmin عندك
$password = "";           // كلمة السر (فارغة في XAMPP افتراضياً)

$conn = mysqli_connect($host, $username, $password, $db_name);

if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}

mysqli_set_charset($conn, "utf8");

// بدء الـ session في كل صفحة
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
?>
