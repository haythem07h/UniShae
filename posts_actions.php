<?php
// ============================================================
//  posts_actions.php  —  إنشاء / تعديل / حذف المنشورات
// ============================================================
require 'config.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: 01-Login-Page.html");
    exit;
}

$user_id = $_SESSION['user_id'];
$action  = $_POST['action'] ?? $_GET['action'] ?? '';

// ══════════════════════════════════════════════════════════════
//  إنشاء منشور جديد
// ══════════════════════════════════════════════════════════════
if ($action === 'create') {
    $title    = trim($_POST['title']);
    $content  = trim($_POST['content']);
    $category = $_POST['category'];
    $audience = $_POST['audience'];

    if (empty($title) || empty($content)) {
        header("Location: 02-Posts-Page.html?error=empty");
        exit;
    }

    $attachment = null;
    if (!empty($_FILES['attachment']['name'])) {
        $ext        = pathinfo($_FILES['attachment']['name'], PATHINFO_EXTENSION);
        $attachment = uniqid('file_') . '.' . $ext;
        move_uploaded_file($_FILES['attachment']['tmp_name'], 'uploads/' . $attachment);
    }

    $stmt = mysqli_prepare($conn,
        "INSERT INTO posts (user_id, title, content, category, audience, attachment)
         VALUES (?, ?, ?, ?, ?, ?)");
    mysqli_stmt_bind_param($stmt, "isssss",
        $user_id, $title, $content, $category, $audience, $attachment);
    mysqli_stmt_execute($stmt);

    header("Location: 02-Posts-Page.html?success=created");
    exit;
}

// ══════════════════════════════════════════════════════════════
//  تعديل منشور
// ══════════════════════════════════════════════════════════════
if ($action === 'edit') {
    $post_id  = intval($_POST['post_id']);
    $title    = trim($_POST['title']);
    $content  = trim($_POST['content']);
    $category = $_POST['category'];
    $audience = $_POST['audience'];

    $stmt = mysqli_prepare($conn,
        "UPDATE posts SET title=?, content=?, category=?, audience=?
         WHERE id=? AND user_id=?");
    mysqli_stmt_bind_param($stmt, "ssssii",
        $title, $content, $category, $audience, $post_id, $user_id);
    mysqli_stmt_execute($stmt);

    header("Location: 02-Posts-Page.html?success=edited");
    exit;
}

// ══════════════════════════════════════════════════════════════
//  حذف منشور
// ══════════════════════════════════════════════════════════════
if ($action === 'delete') {
    $post_id = intval($_GET['id'] ?? $_POST['post_id']);

    if ($_SESSION['role'] === 'admin') {
        $stmt = mysqli_prepare($conn, "DELETE FROM posts WHERE id=?");
        mysqli_stmt_bind_param($stmt, "i", $post_id);
    } else {
        $stmt = mysqli_prepare($conn, "DELETE FROM posts WHERE id=? AND user_id=?");
        mysqli_stmt_bind_param($stmt, "ii", $post_id, $user_id);
    }
    mysqli_stmt_execute($stmt);

    $back = $_SESSION['role'] === 'admin' ? '04-Admin-Page.html' : '02-Posts-Page.html';
    header("Location: $back?success=deleted");
    exit;
}

// ══════════════════════════════════════════════════════════════
//  جلب منشورات المستخدم
// ══════════════════════════════════════════════════════════════
function getUserPosts($conn, $user_id, $filters = []) {
    $kw       = $filters['keyword']  ?? '';
    $category = $filters['category'] ?? '';

    $sql = "SELECT p.*, u.username, u.photo
            FROM posts p
            JOIN users u ON p.user_id = u.id
            WHERE p.user_id = ?";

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
//  جلب المنشورات للصفحة الرئيسية
// ══════════════════════════════════════════════════════════════
function getHomePosts($conn, $specialty, $level, $filters = []) {
    $kw       = $filters['keyword']  ?? '';
    $category = $filters['category'] ?? '';

    $sql = "SELECT p.*, u.username, u.photo
            FROM posts p
            JOIN users u ON p.user_id = u.id
            WHERE (
                p.audience = 'public'
                OR (p.audience = 'specialty' AND u.specialty = ?)
                OR (p.audience = 'level'     AND u.specialty = ? AND u.level = ?)
            )";

    $params = [$specialty, $specialty, $level];
    $types  = "sss";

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
?>
