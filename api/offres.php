<?php
declare(strict_types=1);
require_once __DIR__ . '/connexion.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
deny_unexpected_methods($method);
$id = requested_id();

run_api(function(PDO $db) use ($method,$id): void {
    if ($method === 'GET') {
        if ($id === null) {
            $rows = $db->query('SELECT id, titre, type, statut, description, entreprise_id FROM offres ORDER BY id ASC')->fetchAll();
            json_response($rows);
        }
        $stmt = $db->prepare('SELECT id, titre, type, statut, description, entreprise_id FROM offres WHERE id = ?');
        $stmt->execute([$id]); $row = $stmt->fetch();
        if (!$row) json_response(['error'=>'Offre introuvable.'],404);
        json_response($row);
    }
    if ($method === 'DELETE') {
        $id = require_method_id($id);
        $stmt = $db->prepare('DELETE FROM offres WHERE id = ?'); $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) json_response(['error'=>'Offre introuvable.'],404);
        json_response(['success'=>true]);
    }
    $data = body_json();
    // PATCH accepte une mise à jour partielle ; PUT attend l'objet complet.
    if ($method === 'PATCH') {
        $targetId = require_method_id($id);
        $previous = $db->prepare('SELECT * FROM offres WHERE id = ?');
        $previous->execute([$targetId]);
        $original = $previous->fetch();
        if (!$original) json_response(['error' => 'Offre introuvable.'],404);
        $data = array_replace($original, $data);
    }
    $titre = required_string($data,'titre','Le titre de l’offre');
    $type = required_string($data,'type','Le type');
    $statut = required_string($data,'statut','Le statut');
    $description = optional_string($data,'description',5000);
    $entreprise = filter_var($data['entreprise_id'] ?? null,FILTER_VALIDATE_INT,['options'=>['min_range'=>1]]);
    if ($entreprise === false || $entreprise === null) json_response(['error'=>'Sélectionnez une entreprise valide.'],422);
    if (!in_array($type,['Stage','Alternance'],true)) json_response(['error'=>'Le type doit être Stage ou Alternance.'],422);
    if (!in_array($statut,['ouverte','clôturée'],true)) json_response(['error'=>'Le statut doit être ouverte ou clôturée.'],422);
    $exists = $db->prepare('SELECT 1 FROM entreprises WHERE id = ?'); $exists->execute([$entreprise]);
    if (!$exists->fetchColumn()) json_response(['error'=>'L’entreprise sélectionnée n’existe pas.'],422);
    if ($method === 'POST') {
        $stmt=$db->prepare('INSERT INTO offres (titre,type,statut,description,entreprise_id) VALUES (?,?,?,?,?)');
        $stmt->execute([$titre,$type,$statut,$description,$entreprise]);
        json_response(['id'=>(int)$db->lastInsertId(),'titre'=>$titre,'type'=>$type,'statut'=>$statut,'description'=>$description,'entreprise_id'=>$entreprise],201);
    }
    $id = require_method_id($id);
    $stmt=$db->prepare('UPDATE offres SET titre=?,type=?,statut=?,description=?,entreprise_id=? WHERE id=?');
    $stmt->execute([$titre,$type,$statut,$description,$entreprise,$id]);
    $stmt=$db->prepare('SELECT id, titre, type, statut, description, entreprise_id FROM offres WHERE id=?');
    $stmt->execute([$id]); $row=$stmt->fetch();
    if(!$row) json_response(['error'=>'Offre introuvable.'],404);
    json_response($row);
});