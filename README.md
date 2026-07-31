# IDK Development - Premium Discord Bot

Un bot Discord professionnel et complet pour les boutiques FiveM et Web. Conçu pour IDK Development, ce bot inclut un système de tickets premium, un dashboard web, une intégration Tebex, une modération avancée et bien plus.

## 🚀 Fonctionnalités

### 🎫 Système de Tickets Premium
- Création de tickets avec modales
- 9 catégories de tickets différentes
- Assignation des tickets
- Priorité configurable
- Système de transcripts HTML
- Historique complet des actions
- Temps de réponse et résolution

### 📊 Dashboard Web Complet
- Connexion Discord OAuth2
- Gestion du serveur
- Gestion du bot
- Configuration complète
- Statistiques en temps réel
- Graphiques et analytics
- Mode clair/sombre
- Interface responsive

### 💳 Système de Boutique
- Intégration Tebex
- Synchronisation automatique
- Historique des commandes
- Statut des commandes
- Facturation automatique
- Codes promotionnels
- Gestion des produits

### ⚖️ Modération Avancée
- Ban, Kick, Warn, Timeout
- Mute/Unmute
- Lock/Unlock de salons
- Slowmode
- Clear de messages
- Anti-raid complet
- Anti-spam
- Anti-link
- Captcha

### 📈 Statistiques et Logs
- Logs détaillés
- Suppression/édition de messages
- Logs de modération
- Logs de tickets
- Logs de commandes
- Statistiques utilisateurs
- Historique complet

### 👥 Système de Permissions
- 5 niveaux de permissions
- Permissions personnalisables
- Configuration par rôle
- Système d'avis
- Système de devis
- Facturation

## 📋 Prérequis

- Node.js 22+
- MySQL 8.0+
- Discord Bot Token
- Token Tebex (optionnel)

## ⚡ Installation Rapide

### 1. Cloner le projet

```bash
git clone <repository>
cd idk-development
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'environnement

```bash
cp .env.example .env
```

Éditer `.env` avec vos valeurs:

```env
DISCORD_TOKEN=your_token
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_secret
GUILD_ID=your_guild_id
DATABASE_URL=mysql://user:password@localhost:3306/idk_development
TEBEX_API_KEY=your_tebex_key
```

### 4. Configurer la base de données

```bash
npm run prisma:migrate
```

### 5. Compiler et démarrer

```bash
npm run build
npm start
```

## 🐳 Déploiement avec Docker

### Utiliser Docker Compose (Recommandé)

```bash
docker-compose up -d
```

Cela démarre:
- MySQL
- Bot Discord
- Dashboard Web

## 📁 Structure du Projet

```
src/
├── commands/        # Commandes Slash (100+)
├── events/          # Événements Discord
├── handlers/        # Gestionnaires de chargement
├── buttons/         # Boutons personnalisés
├── selectMenus/     # Menus déroulants
├── modals/          # Formulaires modaux
├── services/        # Services métier
├── database/        # Interactions base de données
├── dashboard/       # Serveur Express & OAuth2
├── tickets/         # Gestion des tickets
├── embeds/          # Embeds personnalisés
├── utils/           # Utilitaires
├── middlewares/     # Middlewares Express
├── logs/            # Système de logs
├── config/          # Configuration
└── locales/         # Traductions

prisma/
├── schema.prisma    # Schéma base de données
└── migrations/      # Migrations

public/
├── assets/          # Ressources statiques
├── css/             # Feuilles de style
└── js/              # JavaScript frontend

```

## 🔧 Configuration

Toute la configuration se fait via:

1. **Fichier .env** - Variables d'environnement
2. **Dashboard Web** - Configuration graphique
3. **Commande /config** - Configuration Discord
4. **Base de données** - Paramètres persistants

## 📚 Commandes

### Administration
- `/admin ban` - Bannir un utilisateur
- `/admin kick` - Expulser un utilisateur
- `/admin warn` - Avertir un utilisateur
- `/admin timeout` - Timeout d'un utilisateur
- `/admin mute` - Rendre muet
- `/admin unmute` - Retirer le mute
- `/admin lock` - Verrouiller un salon
- `/admin unlock` - Déverrouiller un salon
- `/admin clear` - Vider un salon
- `/admin slowmode` - Mode slow du salon

### Tickets
- `/ticket create` - Créer un ticket
- `/ticket close` - Fermer un ticket
- `/ticket lock` - Verrouiller un ticket
- `/ticket add` - Ajouter un membre
- `/ticket remove` - Retirer un membre
- `/ticket transcript` - Générer un transcript

### Statistiques
- `/stats` - Statistiques du serveur
- `/user stats` - Statistiques utilisateur
- `/shop stats` - Statistiques boutique

### Boutique
- `/shop` - Accéder à la boutique
- `/shop products` - Lister les produits
- `/shop orders` - Voir vos commandes
- `/shop invoice` - Générer une facture

### Utilitaires
- `/help` - Aide générale
- `/profile` - Voir le profil
- `/support` - Contacter le support
- `/quote` - Demander un devis
- `/review` - Laisser un avis

## 🔐 Sécurité

- Types stricts TypeScript
- Validation des entrées
- Gestion des erreurs complète
- Logs détaillés
- Permissions par rôle
- Chiffrement des données sensibles
- Protection CSRF
- Sessions sécurisées

## 🚨 Gestion des Erreurs

Le bot inclut:
- Try/catch sur toutes les opérations
- Logs détaillés des erreurs
- Réponses d'erreur à l'utilisateur
- Récupération gracieuse
- Rapports d'erreurs

## 🧪 Tests

```bash
npm run lint          # Vérifier le code
npm run lint:fix      # Corriger automatiquement
npm run typecheck     # Vérifier les types TypeScript
npm run format        # Formater le code
```

## 📊 Base de Données

### Modèles Principaux
- **User** - Utilisateurs
- **Guild** - Serveurs
- **Ticket** - Tickets support
- **Order** - Commandes Tebex
- **Invoice** - Factures
- **Review** - Avis
- **Log** - Logs système
- **Statistic** - Statistiques

Voir `prisma/schema.prisma` pour le schéma complet.

## 🔄 Synchronisation Tebex

Le bot synchronise automatiquement:
- Produits
- Commandes
- Paiements
- Promotions

Via webhooks et APIs.

## 📧 Support

Pour toute question ou problème:
- Créer un ticket sur le serveur Discord
- Ouvrir une issue GitHub
- Contacter le support IDK Development

## 📜 Licence

Copyright © 2024 IDK Development. Tous droits réservés.

## 🎯 Feuille de Route

- [ ] Intégration PayPal
- [ ] Système de votes
- [ ] Analytics avancés
- [ ] Intégration Trello
- [ ] Système de point
- [ ] Leaderboards
- [ ] Support multilingue complet

## 💡 Contribuer

Les contributions sont bienvenues! Veuillez:
1. Fork le projet
2. Créer une branche (`git checkout -b feature/amazing`)
3. Commit les changements (`git commit -m 'Add amazing feature'`)
4. Push vers la branche (`git push origin feature/amazing`)
5. Ouvrir une Pull Request

## 🙏 Remerciements

Remerciements spéciaux à:
- Discord.js
- Prisma
- Express
- Tebex

---

**Fait avec ❤️ par IDK Development**
