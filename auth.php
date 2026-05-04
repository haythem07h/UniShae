<?php
// ============================================================
//  auth.php  —  Login & Register
// ============================================================
require 'config.php';

// ══════════════════════════════════════════════════════════════
//  LOGIN
// ══════════════════════════════════════════════════════════════
if (isset($_POST['action']) && $_POST['action'] === 'login') {

    $email    = trim($_POST['email']);
    $password = trim($_POST['password']);

    if (empty($email) || empty($password)) {
        header("Location: 01-Login-Page.html?error=empty");
        exit;
    }

    $stmt = mysqli_prepare($conn, "SELECT * FROM users WHERE email = ?");
    mysqli_stmt_bind_param($stmt, "s", $email);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $user   = mysqli_fetch_assoc($result);

    if ($user && password_verify($password, $user['password'])) {
        $_SESSION['user_id']   = $user['id'];
        $_SESSION['username']  = $user['username'];
        $_SESSION['role']      = $user['role'];
        $_SESSION['specialty'] = $user['specialty'];
        $_SESSION['level']     = $user['level'];
        $_SESSION['photo']     = $user['photo'];

        if ($user['role'] === 'admin') {
            header("Location: 04-Admin-Page.html");
        } else {
            header("Location: 00-Home-Page.html");
        }
        exit;
    } else {
        header("Location: 01-Login-Page.html?error=invalid");
        exit;
    }
}

// ══════════════════════════════════════════════════════════════
//  REGISTER
// ══════════════════════════════════════════════════════════════
if (isset($_POST['action']) && $_POST['action'] === 'register') {

    $username   = trim($_POST['username']);
    $family     = trim($_POST['family_name']);
    $email      = trim($_POST['email']);
    $password   = trim($_POST['password']);
    $specialty  = trim($_POST['specialty']);
    $level      = trim($_POST['level']);
    $student_id = trim($_POST['student_id']);

    if (empty($username) || empty($family) || empty($email) ||
        empty($password) || empty($specialty) || empty($level) || empty($student_id)) {
        header("Location: 01-Login-Page.html?error=empty_register");
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        header("Location: 01-Login-Page.html?error=invalid_email");
        exit;
    }

    $check = mysqli_prepare($conn, "SELECT id FROM users WHERE email = ?");
    mysqli_stmt_bind_param($check, "s", $email);
    mysqli_stmt_execute($check);
    mysqli_stmt_store_result($check);
    if (mysqli_stmt_num_rows($check) > 0) {
        header("Location: 01-Login-Page.html?error=email_exists");
        exit;
    }

    $photo_name = 'default.jpg';
    if (!empty($_FILES['photo']['name'])) {
        $ext        = pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION);
        $photo_name = uniqid('photo_') . '.' . $ext;
        move_uploaded_file($_FILES['photo']['tmp_name'], 'uploads/' . $photo_name);
    }

    $card_name = null;
    if (!empty($_FILES['card_photo']['name'])) {
        $ext       = pathinfo($_FILES['card_photo']['name'], PATHINFO_EXTENSION);
        $card_name = uniqid('card_') . '.' . $ext;
        move_uploaded_file($_FILES['card_photo']['tmp_name'], 'uploads/' . $card_name);
    }

    $hashed = password_hash($password, PASSWORD_DEFAULT);

    $stmt = mysqli_prepare($conn,
        "INSERT INTO users (username, family_name, email, password, specialty, level, student_id, photo, card_photo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    mysqli_stmt_bind_param($stmt, "sssssssss",
        $username, $family, $email, $hashed,
        $specialty, $level, $student_id, $photo_name, $card_name);

    if (mysqli_stmt_execute($stmt)) {
        header("Location: 01-Login-Page.html?success=registered");
    } else {
        header("Location: 01-Login-Page.html?error=db_error");
    }
    exit;
}

// ══════════════════════════════════════════════════════════════
//  LOGOUT
// ══════════════════════════════════════════════════════════════
if (isset($_GET['logout'])) {
    session_destroy();
    header("Location: 01-Login-Page.html");
    exit;
}
?>
