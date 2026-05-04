<?php
// ============================================================
//  interactions.php  —  التعليقات والمفضلة
// ============================================================
require 'config.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: 01-Login-Page.html");
    exit;
}

$user_id = $_SESSION['user_id'];
$action  = $_POST['action'] ?? $_GET['action'] ?? '';

// ══════════════════════════════════════════════════════════════
//  إضافة تعليق
// ══════════════════════════════════════════════════════════════
if ($action === 'add_comment') {
    $post_id = intval($_POST['post_id']);
    $content = trim($_POST['content']);

    if (!empty($content)) {
        $stmt = mysqli_prepare($conn,
            "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "iis", $post_id, $user_id, $content);
        mysqli_stmt_execute($stmt);
    }

    $back = $_POST['from_page'] ?? '00-Home-Page.html';
    header("Location: $back#post-$post_id");
    exit;
}

// ══════════════════════════════════════════════════════════════
//  حذف تعليق
// ══════════════════════════════════════════════════════════════
if ($action === 'delete_comment') {
    $comment_id = intval($_GET['id']);

    if ($_SESSION['role'] === 'admin') {
        $stmt = mysqli_prepare($conn, "DELETE FROM comments WHERE id=?");
        mysqli_stmt_bind_param($stmt, "i", $comment_id);
    } else {
        $stmt = mysqli_prepare($conn, "DELETE FROM comments WHERE id=? AND user_id=?");
        mysqli_stmt_bind_param($stmt, "ii", $comment_id, $user_id);
    }
    mysqli_stmt_execute($stmt);

    header("Location: " . ($_GET['from'] ?? '00-Home-Page.html'));
    exit;
}

// ══════════════════════════════════════════════════════════════
//  إضافة / إزالة من المفضلة
// ══════════════════════════════════════════════════════════════
if ($action === 'toggle_favorite') {
    $post_id = intval($_POST['post_id']);

    $check = mysqli_prepare($conn,
        "SELECT id FROM favorites WHERE user_id=? AND post_id=?");
    mysqli_stmt_bind_param($check, "ii", $user_id, $post_id);
    mysqli_stmt_execute($check);
    mysqli_stmt_store_result($check);

    if (mysqli_stmt_num_rows($check) > 0) {
        $del = mysqli_prepare($conn,
            "DELETE FROM favorites WHERE user_id=? AND post_id=?");
        mysqli_stmt_bind_param($del, "ii", $user_id, $post_id);
        mysqli_stmt_execute($del);
        $msg = 'removed';
    } else {
        $ins = mysqli_prepare($conn,
            "INSERT INTO favorites (user_id, post_id) VALUES (?, ?)");
        mysqli_stmt_bind_param($ins, "ii", $user_id, $post_id);
        mysqli_stmt_execute($ins);
        $msg = 'added';
    }

    header("Location: " . ($_POST['from_page'] ?? '00-Home-Page.html') . "?fav=$msg");
    exit;
}

// ══════════════════════════════════════════════════════════════
//  جلب مفضلات المستخدم
// ══════════════════════════════════════════════════════════════
function getFavorites($conn, $user_id, $filters = []) {
    $kw       = $filters['keyword']  ?? '';
    $category = $filters['category'] ?? '';

    $sql = "SELECT p.*, u.username, u.photo
            FROM favorites f
            JOIN posts p ON f.post_id = p.id
            JOIN users u ON p.user_id  = u.id
            WHERE f.user_id = ?";

    $params = [$user_id];
    $types  = "i";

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

    $sql .= " ORDER BY p.created_at DESC";

    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, $types, ...$params);
    mysqli_stmt_execute($stmt);
    return mysqli_stmt_get_result($stmt);
}

// ══════════════════════════════════════════════════════════════
//  جلب تعليقات منشور معين
// ══════════════════════════════════════════════════════════════
function getComments($conn, $post_id) {
    $stmt = mysqli_prepare($conn,
        "SELECT c.*, u.username, u.photo
         FROM comments c
         JOIN users u ON c.user_id = u.id
         WHERE c.post_id = ?
         ORDER BY c.created_at ASC");
    mysqli_stmt_bind_param($stmt, "i", $post_id);
    mysqli_stmt_execute($stmt);
    return mysqli_stmt_get_result($stmt);
}
?>
