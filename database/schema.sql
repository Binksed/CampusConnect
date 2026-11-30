CREATE DATABASE IF NOT EXISTS campusconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campusconnect;

CREATE TABLE IF NOT EXISTS entreprises (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nom VARCHAR(150) NOT NULL,
    secteur VARCHAR(150) NOT NULL DEFAULT '',
    ville VARCHAR(150) NOT NULL DEFAULT '',
    site_web VARCHAR(255) NOT NULL DEFAULT '',
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS offres (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    titre VARCHAR(150) NOT NULL,
    type VARCHAR(50) NOT NULL,
    statut ENUM('ouverte','clôturée') NOT NULL DEFAULT 'ouverte',
    description TEXT NOT NULL,
    entreprise_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_entreprise (entreprise_id),
    CONSTRAINT fk_offres_entreprise FOREIGN KEY (entreprise_id)
        REFERENCES entreprises(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;
