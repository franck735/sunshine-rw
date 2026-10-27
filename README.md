# Sunrise Ltd — fonctionnement local

Sunrise Ltd fonctionne sans Supabase ni serveur de données. Les comptes, dossiers,
échanges et notifications sont conservés dans `localStorage`; les fichiers sont
enregistrés dans IndexedDB. La session est isolée par onglet. Ouvrez un nouvel
onglet pour vous connecter avec un autre rôle sur le même appareil.

Il existe trois espaces : super administrateur, administrateur et utilisateur.
Un administrateur ne peut prendre qu’un dossier disponible ou déjà attribué à
son compte. La conversation est accessible uniquement au demandeur et au
traitant assigné. Un compte rendu est requis à chaque mise à jour; un dossier ne
peut être finalisé sans livrable joint.

## Comptes locaux préchargés

- Super administrateur : `francknyengele735@gmail.com`
- Administrateurs : `admin1@gmail.com`, `admin2@gmail.com`
- Utilisateur : `utilisateur@gmail.com`

Les mots de passe initiaux sont ceux communiqués par le propriétaire. Le
navigateur enregistre des condensats PBKDF2, jamais les mots de passe en clair.

Les données restent propres à un navigateur et à une adresse locale. Elles ne
sont ni synchronisées entre appareils ni restaurées après l’effacement des
données du site. Les rôles locaux servent à séparer les espaces de cette
installation ; ils ne résistent pas à une personne qui contrôle le navigateur.

## Démarrer

```sh
npm install
npm run dev
```
