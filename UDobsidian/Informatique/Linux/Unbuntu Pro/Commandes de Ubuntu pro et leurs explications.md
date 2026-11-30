# Commandes de Ubuntu pro et leurs explications
Voici la liste des commandes principales pour l'outil `pro` (Ubuntu Pro Client), basée sur la documentation officielle .

### 🔑 Commandes de gestion de l'abonnement

| Commande | Explication |
| :--- | :--- |
| `pro status` | Affiche l'état de votre abonnement Ubuntu Pro. Indique si la machine est attachée, les détails du contrat et le statut (`enabled`, `disabled`) de chaque service disponible . |
| `pro attach <token>` | Attache votre machine à un abonnement Ubuntu Pro en utilisant le token. Si vous n'avez pas de token, la commande génère un code pour une liaison via navigateur . |
| `pro detach` | Détache la machine de son abonnement Ubuntu Pro actuel . |
| `pro refresh` | Met à jour les informations locales liées à Ubuntu Pro, comme les détails du contrat ou les messages système . |

### ⚙️ Gestion des services

| Commande | Explication |
| :--- | :--- |
| `pro enable <service>` | Active et configure un service Ubuntu Pro spécifique (ex: `esm-apps`, `fips`). La disponibilité dépend de votre abonnement . |
| `pro disable <service>` | Désactive un ou plusieurs services Ubuntu Pro actifs. Utilisez `--purge` pour aussi retirer les paquets associés . |
| `pro help [service]` | Affiche des informations détaillées sur les services Ubuntu Pro . |

### 🛡️ Commandes de sécurité et maintenance

| Commande | Explication |
| :--- | :--- |
| `pro fix <CVE/USN>` | Analyse et tente de résoudre automatiquement une vulnérabilité (CVE) ou un avis de sécurité (USN) sur votre système . |
| `pro security-status` | Affiche un résumé des paquets installés pour évaluer le support de sécurité, y compris ceux couverts par l'ESM . |
| `pro cve <CVE>` | Affiche toutes les informations disponibles pour un CVE spécifique . |
| `pro cves` | Liste les vulnérabilités CVE qui affectent le système (peut être filtré par `--fixable` ou `--unfixable`) . |
| `pro system reboot-required` | Vérifie si un redémarrage est nécessaire après une mise à jour de sécurité. Peut indiquer `yes-kernel-livepatches-applied` . |

### 🛠️ Commandes avancées et utilitaires

| Commande | Explication |
| :--- | :--- |
| `pro config` | Permet de gérer la configuration du client Ubuntu Pro (voir, définir ou supprimer des paramètres) . |
| `pro collect-logs` | Rassemble les logs et informations système dans une archive pour faciliter le débogage . |
| `pro api` | Permet d'appeler directement les endpoints de l'API interne du client Ubuntu Pro pour des opérations avancées . |
| `pro auto-attach` | Tente d'attacher automatiquement la machine pour les instances cloud Ubuntu Pro pré-configurées . |

Pour plus de détails ou d'exemples sur l'utilisation de ces commandes, vous pouvez consulter la [documentation officielle](https://documentation.ubuntu.com/pro-client/en/latest/).
