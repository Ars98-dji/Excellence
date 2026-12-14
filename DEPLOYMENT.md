# Mise en ligne sur InfinityFree (gratuit)

Le site complet (React + API Laravel) est servi par **un seul hébergement PHP**, sur **un seul domaine**.
C'est voulu : InfinityFree bloque les appels d'API venant d'un autre site (protection anti-robots),
mais pas ceux qui viennent de la même adresse. Le front n'est donc **pas** sur Vercel.

## 1. Préparer les fichiers (sur ton PC)

```bash
./deploy/build.sh
```

Le script compile le front, installe les dépendances PHP de production et prépare le dossier
`dist/excellence`. À la fin, il affiche une ligne `APP_KEY for the server .env: base64:...` : **garde-la**.

## 2. Créer l'hébergement

1. Crée un compte sur infinityfree.com, puis **Create Account** → choisis un sous-domaine gratuit
   (ex. `lexcellence.infinityfreeapp.com`) ou ton propre domaine.
2. Dans le panneau : **PHP Version** → choisis **8.2 ou plus**.
3. **MySQL Databases** → crée une base (ex. `restaurant`). Note : *MySQL Host Name*, *DB Name*, *Username*, *Password*.
4. Active le **SSL gratuit** (menu *SSL Certificates*) pour avoir `https://`.

## 3. Envoyer les fichiers

1. Installe **FileZilla**. Identifiants FTP : panneau InfinityFree → *FTP Details*.
2. Ouvre le dossier `htdocs` sur le serveur et **supprime** le fichier `index2.html` s'il existe.
3. Envoie **tout le contenu** de `dist/excellence` dans `htdocs`, y compris le fichier `.htaccess`
   (dans FileZilla : *Serveur → Forcer l'affichage des fichiers cachés*).
   Environ 6 700 fichiers : compte 15 à 30 minutes.

## 4. Configurer `.env`

Dans `htdocs`, renomme `.env.example` en `.env` et modifie :

| Clé | Valeur |
|---|---|
| `APP_KEY` | la ligne `base64:...` donnée par le script |
| `APP_URL` | `https://ton-site.infinityfreeapp.com` |
| `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | valeurs de l'étape 2 |
| `INSTALL_TOKEN` | une longue suite de caractères au hasard |

## 5. Installer la base de données

Ouvre une seule fois dans le navigateur :

```
https://ton-site.infinityfreeapp.com/install?token=TON_INSTALL_TOKEN
```

La page affiche `Installed.` : les tables et les données de démo sont créées.
**Ensuite, supprime la ligne `INSTALL_TOKEN` du fichier `.env`** : la page d'installation est alors désactivée.

## 6. Vérifier

- `https://ton-site…/` : la page d'accueil s'affiche
- `https://ton-site…/menu` → ajoute un plat → commande → la page de paiement de démonstration s'ouvre
- `https://ton-site…/login` → bouton *Remplir avec le compte démo* → le tableau de bord s'ouvre
- `https://ton-site…/.env` doit renvoyer **403 Forbidden** (fichier protégé)

## Activer les vrais paiements

Tant que les clés sont vides, le site utilise une **page de paiement simulée** (clairement indiquée).
Pour encaisser vraiment, ajoute les clés dans `.env` :

| Clé | Où la trouver |
|---|---|
| `FEDAPAY_SECRET_KEY` | Tableau de bord FedaPay → *Développeurs* → *Clés API* (commence par `sk_sandbox_` en test, `sk_live_` en production) |
| `FEDAPAY_ENVIRONMENT` | `sandbox` pour tester, `live` pour encaisser |
| `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET` | developer.paypal.com → *Apps & Credentials* |
| `PAYPAL_MODE` | `sandbox` ou `live` |

Important :
- le site doit être en **https** (`APP_URL` en `https://`), sinon FedaPay et PayPal refusent l'adresse de retour ;
- les webhooks ne sont **pas nécessaires** : le statut est vérifié auprès de FedaPay ou PayPal au retour du client et à chaque ouverture de la page de suivi (InfinityFree bloque les webhooks) ;
- fais d'abord un paiement en mode `sandbox` pour vérifier que l'hébergeur laisse passer les appels sortants.

## Mettre à jour le site plus tard

Relance `./deploy/build.sh`, puis renvoie uniquement les dossiers modifiés
(en général `public/build`, `app`, `resources/views`, `lang`). Ne réenvoie jamais ton `.env`.

## Passer sur un vrai nom de domaine

Quand un client paie : achète le domaine, ajoute-le dans InfinityFree (*Addon Domains*) ou chez un hébergeur payant,
puis change seulement `APP_URL` dans `.env`. Aucun changement de code n'est nécessaire.

## En cas de problème

| Symptôme | Cause probable |
|---|---|
| Page blanche / erreur 500 | `APP_KEY` vide, ou version PHP < 8.2 |
| « Impossible de charger ces données » | identifiants MySQL incorrects dans `.env` |
| Erreur 419 à la connexion | `APP_URL` en `http://` alors que le site est en `https://` |
| Les photos envoyées ne s'affichent pas | le dossier `public/uploads` n'existe pas sur le serveur |

Pour voir l'erreur exacte : passe temporairement `APP_DEBUG=true`, recharge la page, **puis remets `false`**.
