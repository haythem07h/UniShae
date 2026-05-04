<?php
// ============================================================
//  admin_actions.php  —  إجراءات المدير
// ============================================================
require 'config.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    header("Location: 01-Login-Page.html");
    exit;
}

$action = $_GET['action'] ?? $_POST['action'] ?? '';

// ══════════════════════════════════════════════════════════════
//  حذف مستخدم
// ══════════════════════════════════════════════════════════════
if ($action === 'delete_user') {
    $target_id = intval($_GET['id']);

    if ($target_id === $_SESSION['user_id']) {
        header("Location: 04-Admin-Page.html?error=cannot_self_delete");
        exit;
    }

    $stmt = mysqli_prepare($conn, "DELETE FROM users WHERE id=?");
    mysqli_stmt_bind_param($stmt, "i", $target_id);
    mysqli_stmt_execute($stmt);

    header("Location: 04-Admin-Page.html?success=user_deleted");
    exit;
}

// ══════════════════════════════════════════════════════════════
//  جلب كل المستخدمين للعرض
// ══════════════════════════════════════════════════════════════
function getAllUsers($conn, $filters = []) {
    $kw       = $filters['keyword']  ?? '';
    $specialty= $filters['specialty']?? '';
    $level    = $filters['level']    ?? '';

    $sql    = "SELECT * FROM users WHERE role='student'";
    $params = [];
    $types  = "";

    if ($kw) {
        $sql     .= " AND (username LIKE ? OR email LIKE ?)";
        $like     = "%$kw%";
        $params[] = $like;
        $params[] = $like;
        $types   .= "ss";
    }
    if ($specialty) {
        $sql     .= " AND specialty = ?";
        $params[] = $specialty;
        $types   .= "s";
    }
    if ($level) {
        $sql     .= " AND level = ?";
        $params[] = $level;
        $types   .= "s";
    }

    $sql .= " ORDER BY created_at DESC";

    if ($params) {
        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, $types, ...$params);
        mysqli_stmt_execute($stmt);
        return mysqli_stmt_get_result($stmt);
    }

    return mysqli_query($conn, $sql);
}

// ══════════════════════════════════════════════════════════════
//  جلب كل المنشورات للـ Admin
// ══════════════════════════════════════════════════════════════
function getAllPosts($conn, $filters = []) {
    $kw       = $filters['keyword']  ?? '';
    $category = $filters['category'] ?? '';
    $specialty= $filters['specialty']?? '';

    $sql    = "SELECT p.*, u.username, u.specialty, u.level, u.photo
               FROM posts p JOIN users u ON p.user_id = u.id
               WHERE 1=1";
    $params = [];
    $types  = "";

    if ($kw) {
        $sql     .= " AND (p.title LIKE ? OR p.content LIKE ?)";
        $like     = "%$kw%";
        $params[] = $like;
        $params[] = $like;
        $types   .= "ss";
    }
    if ($category) {
        $sql     .= " AND p.category = ?";
        $params[] = $category;
        $types   .= "s";
    }
    if ($specialty) {
        $sql     .= " AND u.specialty = ?";
        $params[] = $specialty;
        $types   .= "s";
    }

    $sql .= " ORDER BY p.created_at DESC";

    if ($params) {
        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, $types, ...$params);
        mysqli_stmt_execute($stmt);
        return mysqli_stmt_get_result($stmt);
    }

    return mysqli_query($conn, $sql);
}
?>
