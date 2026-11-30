<?php
declare(strict_types=1);
require_once __DIR__ . '/connexion.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
deny_unexpected_methods($method);
$id = requested_id();

run_api(function(PDO $db) use ($method, $id): void {
    if ($method === 'GET') {
        if ($id === null) {
            $rows = $db->query('SELECT id, nom, secteur, ville, site_web FROM entreprises ORDER BY id ASC')->fetchAll();
            json_response($rows);
        }
        $stmt = $db->prepare('SELECT id, nom, secteur, ville, site_web FROM entreprises WHERE id = ?');
        $stmt->execute([$id]); $row = $stmt->fetch();
        if (!$row) json_response(['error' => 'Entreprise introuvable.'],404);
        json_response($row);
    }
    if ($method === 'DELETE') {
        $id = require_method_id($id);
        $stmt = $db->prepare('SELECT COUNT(*) FROM offres WHERE entreprise_id = ?');
        $stmt->execute([$id]);
        if ((int)$stmt->fetchColumn() > 0) json_response(['error' => 'Cette entreprise possède des offres. Supprimez d’abord ses offres.'],409);
        $stmt = $db->prepare('DELETE FROM entreprises WHERE id = ?'); $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) json_response(['error' => 'Entreprise introuvable.'],404);
        json_response(['success'=>true]);
    }
    $data = body_json();
    // PATCH accepte une mise à jour partielle ; PUT attend l'objet complet.
    if ($method === 'PATCH') {
        $targetId = require_method_id($id);
        $previous = $db->prepare('SELECT * FROM entreprises WHERE id = ?');
        $previous->execute([$targetId]);
        $original = $previous->fetch();
        if (!$original) json_response(['error' => 'Entreprise introuvable.'],404);
        $data = array_replace($original, $data);
    }
    $nom = required_string($data,'nom','Le nom de l’entreprise');
    $secteur = optional_string($data,'secteur',150);
    $ville = optional_string($data,'ville',150);
    $site_web = optional_string($data,'site_web',255);
    if ($site_web !== '' && (!filter_var($site_web,FILTER_VALIDATE_URL) || !preg_match('~^https?://~i',$site_web))) {
        json_response(['error'=>'Le site web doit être une URL complète (http/https).'],422);
    }
    if ($method === 'POST') {
        $stmt = $db->prepare('INSERT INTO entreprises (nom, secteur, ville, site_web) VALUES (?,?,?,?)');
        $stmt->execute([$nom,$secteur,$ville,$site_web]);
        json_response(['id'=>(int)$db->lastInsertId(),'nom'=>$nom,'secteur'=>$secteur,'ville'=>$ville,'site_web'=>$site_web],201);
    }
    $id = require_method_id($id);
    $stmt = $db->prepare('UPDATE entreprises SET nom = ?, secteur = ?, ville = ?, site_web = ? WHERE id = ?');
    $stmt->execute([$nom,$secteur,$ville,$site_web,$id]);
    $stmt = $db->prepare('SELECT id, nom, secteur, ville, site_web FROM entreprises WHERE id = ?');
    $stmt->execute([$id]); $row = $stmt->fetch();
    if (!$row) json_response(['error'=>'Entreprise introuvable.'],404);
    json_response($row);
});