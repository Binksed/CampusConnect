<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function json_response(mixed $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function connect_db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $host = getenv('DB_HOST') ?: '127.0.0.1';
    $port = getenv('DB_PORT') ?: '8889'; // Port MySQL MAMP habituel ; personnaliser selon l'installation.
    $dbname = getenv('DB_NAME') ?: 'campusconnect';
    $username = getenv('DB_USER') ?: 'root';
    $password = getenv('DB_PASSWORD');
    if ($password === false) $password = 'root'; // Valeur locale MAMP courante.
    $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
    $pdo = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function body_json(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '', true);
    if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE || array_is_list($data)) {
        json_response(['error' => 'Envoyez un objet JSON valide.'], 400);
    }
    return $data;
}

function requested_id(): ?int {
    if (!isset($_GET['id'])) return null;
    $id = filter_var($_GET['id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) json_response(['error' => 'Identifiant invalide.'], 400);
    return $id;
}

function utf8_len(string $value): int {
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : (preg_match_all('/./us', $value) ?: 0);
}

function required_string(array $data, string $key, string $label, int $max = 150): string {
    $value = $data[$key] ?? null;
    if (!is_string($value) || trim($value) === '') {
        json_response(['error' => "$label est obligatoire."], 422);
    }
    $value = trim($value);
    if (utf8_len($value) > $max) json_response(['error' => "$label est trop long."], 422);
    return $value;
}

function optional_string(array $data, string $key, int $max = 255): string {
    $value = $data[$key] ?? '';
    if (!is_string($value)) json_response(['error' => "Format invalide pour $key."], 422);
    $value = trim($value);
    if (utf8_len($value) > $max) json_response(['error' => "Le champ $key est trop long."], 422);
    return $value;
}

function require_method_id(?int $id): int {
    if ($id === null) json_response(['error'=>'Un identifiant est requis (?id=...).'],400);
    return $id;
}

function deny_unexpected_methods(string $method): void {
    if (!in_array($method, ['GET','POST','PUT','PATCH','DELETE'], true)) {
        header('Allow: GET, POST, PUT, PATCH, DELETE');
        json_response(['error'=>'Méthode non autorisée.'],405);
    }
}

function run_api(callable $fn): void {
    try { $fn(connect_db()); }
    catch (PDOException $e) {
        error_log('[CampusConnect PDO] '.$e->getMessage());
        if ($e->getCode() === '23000') json_response(['error' => 'Cette opération enfreint une contrainte de la base de données.'],409);
        json_response(['error' => 'Erreur de connexion ou de base de données. Vérifiez la configuration MAMP/MySQL.'],500);
    }
    catch (Throwable $e) {
        error_log('[CampusConnect API] '.$e->getMessage());
        json_response(['error' => 'Erreur interne du serveur.'],500);
    }
}