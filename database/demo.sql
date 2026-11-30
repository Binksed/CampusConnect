USE campusconnect;
INSERT INTO entreprises (nom, secteur, ville, site_web) VALUES
('TechSolutions', 'Technologies', 'Lille', 'https://example.com/techsolutions'),
('DigitalCom', 'Communication', 'Roubaix', 'https://example.com/digitalcom'),
('DataNext', 'Data & IA', 'Villeneuve-d’Ascq', 'https://example.com/datanext'),
('GreenData', 'Écologie & tech', 'Tourcoing', 'https://example.com/greendata'),
('PixelForge', 'Développement web', 'Lille', 'https://example.com/pixelforge');
INSERT INTO offres (titre, type, statut, description, entreprise_id) VALUES
('Développeur Web Frontend', 'Stage', 'ouverte', 'Participez à la création d’interfaces web intuitives et accessibles avec HTML, CSS et JavaScript.', 1),
('Assistant Marketing Digital', 'Stage', 'ouverte', 'Accompagnez une équipe marketing dans ses campagnes digitales et l’analyse des performances.', 2),
('Développeur Python', 'Stage', 'clôturée', 'Développez des scripts Python pour automatiser la gestion de données.', 3),
('Ingénieur IA Junior', 'Alternance', 'ouverte', 'Découvrez le développement de solutions d’intelligence artificielle appliquée et d’API.', 3),
('Développeur Full-Stack', 'Stage', 'ouverte', 'Contribuez à un outil métier complet, du frontend à l’API.', 5),
('Technicien Cloud & DevOps', 'Alternance', 'ouverte', 'Participez à l’automatisation des déploiements et au suivi d’environnements cloud.', 1),
('Analyste données environnementales', 'Stage', 'clôturée', 'Analysez des jeux de données pour soutenir des projets environnementaux.', 4);