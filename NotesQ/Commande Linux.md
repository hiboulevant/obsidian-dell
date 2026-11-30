---
tags: 
- linux/gestion_fichier
- commande/linux
- commande/essentielle
---
# Commande Linux
---
Voici une liste complète des commandes Linux essentielles, organisées par catégorie, avec des commentaires expliquant leur utilité et leurs options courantes.

---

## 📁 **Gestion des fichiers et répertoires**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `ls` | Liste le contenu d'un répertoire | `ls -la` (affiche tout, même cachés, en détail) |
| `cd` | Change de répertoire | `cd /home/user` ou `cd ..` (remonte d'un niveau) |
| `pwd` | Affiche le chemin absolu du répertoire courant | `pwd` → `/home/user/Documents` |
| `mkdir` | Crée un nouveau répertoire | `mkdir nouveau_dossier` |
| `rmdir` | Supprime un répertoire **vide** | `rmdir ancien_dossier` |
| `rm` | Supprime des fichiers ou dossiers (avec option -r pour récursif) | `rm -rf dossier/` (⚠️ dangereux) |
| `cp` | Copie un fichier ou un dossier | `cp fichier.txt backup/` |
| `mv` | Déplace ou renomme un fichier/dossier | `mv fichier.txt nouveau_nom.txt` |
| `touch` | Crée un fichier vide ou met à jour sa date | `touch monfichier.txt` |
| `file` | Détermine le type d'un fichier | `file image.jpg` |

---

## 📄 **Visualisation et édition de texte**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `cat` | Affiche le contenu d'un fichier | `cat fichier.txt` |
| `less` | Affiche un fichier page par page (navigation avec flèches) | `less long_fichier.log` |
| `head` | Affiche les 10 premières lignes | `head -n 20 fichier.txt` |
| `tail` | Affiche les 10 dernières lignes | `tail -f fichier.log` (suit les nouvelles lignes en temps réel) |
| `nano` | Éditeur de texte simple dans le terminal | `nano script.sh` |
| `vim` | Éditeur avancé (mode commande/insertion) | `vim fichier.conf` |
| `echo` | Affiche un message ou écrit dans un fichier | `echo "Bonjour" > salutation.txt` |

---

## 🔍 **Recherche et filtrage**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `grep` | Cherche un motif dans un fichier ou une sortie | `grep "erreur" log.txt` |
| `find` | Recherche des fichiers dans une arborescence | `find /home -name "*.pdf"` |
| `locate` | Recherche rapide via une base de données | `locate config.xml` |
| `which` | Affiche le chemin d'un exécutable | `which python` |
| `wc` | Compte les lignes, mots, caractères | `wc -l fichier.txt` (nombre de lignes) |

---

## 🧠 **Gestion des processus**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `ps` | Affiche les processus en cours | `ps aux` (tous les processus détaillés) |
| `top` | Moniteur interactif des processus (ressources CPU/RAM) | `top` (appuyez sur `q` pour quitter) |
| `htop` | Version améliorée de top (plus colorée) | `htop` (à installer si absent) |
| `kill` | Termine un processus par son PID | `kill -9 1234` (force l'arrêt) |
| `pkill` | Tue un processus par son nom | `pkill firefox` |
| `bg` | Met un processus en arrière-plan | `bg %1` |
| `fg` | Ramène un processus au premier plan | `fg %1` |
| `jobs` | Liste les tâches en arrière-plan | `jobs` |

---

## 🗜️ **Compression et archives**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `tar` | Crée ou extrait des archives .tar | `tar -czvf archive.tar.gz dossier/` (compresser) <br> `tar -xzvf archive.tar.gz` (extraire) |
| `gzip` | Compresse un fichier en .gz | `gzip fichier.txt` |
| `gunzip` | Décompresse un fichier .gz | `gunzip fichier.txt.gz` |
| `zip` | Crée une archive .zip | `zip -r archive.zip dossier/` |
| `unzip` | Extrait une archive .zip | `unzip archive.zip` |

---

## 👤 **Gestion des utilisateurs et permissions**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `whoami` | Affiche l'utilisateur actuel | `whoami` → `john` |
| `id` | Affiche l'UID, GID et groupes | `id` |
| `chmod` | Change les permissions d'un fichier | `chmod 755 script.sh` |
| `chown` | Change le propriétaire d'un fichier | `chown user:group fichier.txt` |
| `passwd` | Change le mot de passe utilisateur | `passwd` |
| `sudo` | Exécute une commande en tant que superutilisateur | `sudo apt update` |

---

## 🌐 **Réseau**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `ping` | Teste la connectivité vers une adresse | `ping google.com` |
| `curl` | Transfère des données depuis/vers un serveur | `curl -O https://example.com/fichier.zip` |
| `wget` | Télécharge un fichier depuis le web | `wget https://example.com/fichier.zip` |
| `ifconfig` | Affiche/config les interfaces réseau (remplacé par `ip`) | `ifconfig` ou `ip a` |
| `ip` | Affiche et modifie les paramètres réseau | `ip addr show` |
| `netstat` | Affiche les connexions réseau, ports, etc. | `netstat -tulpn` |
| `ssh` | Se connecte à un serveur distant via SSH | `ssh user@192.168.1.10` |
| `scp` | Copie des fichiers via SSH | `scp fichier.txt user@serveur:/home/` |

---

## 💿 **Gestion des disques et systèmes de fichiers**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `df` | Affiche l'espace disque utilisé/restant | `df -h` (lisible par l'humain) |
| `du` | Affiche la taille d'un dossier ou fichier | `du -sh dossier/` |
| `mount` | Monte un périphérique ou système de fichiers | `mount /dev/sdb1 /mnt` |
| `umount` | Démonte un système de fichiers | `umount /mnt` |
| `fdisk` | Gère les partitions | `sudo fdisk -l` |

---

## 📦 **Gestion des paquets (selon la distribution)**

### Debian/Ubuntu (APT) :
| Commande | Description |
|----------|-------------|
| `apt update` | Met à jour la liste des paquets |
| `apt upgrade` | Met à niveau tous les paquets installés |
| `apt install <paquet>` | Installe un paquet |
| `apt remove <paquet>` | Supprime un paquet |
| `apt search <mot>` | Cherche un paquet |

### Red Hat/Fedora (DNF/YUM) :
| Commande | Description |
|----------|-------------|
| `dnf install <paquet>` | Installe un paquet |
| `dnf remove <paquet>` | Supprime un paquet |
| `dnf search <mot>` | Cherche un paquet |

---

## ⚙️ **Commandes système et informations**

| Commande | Description | Exemple |
|----------|-------------|---------|
| `uname` | Affiche des infos sur le système | `uname -a` (tout) |
| `uptime` | Temps depuis le dernier redémarrage | `uptime` |
| `dmesg` | Affiche les messages du noyau | `dmesg \| tail` |
| `history` | Affiche l'historique des commandes | `history` |
| `alias` | Crée un raccourci pour une commande | `alias ll='ls -la'` |
| `date` | Affiche ou modifie la date/heure | `date` |
| `cal` | Affiche un calendrier | `cal 2025` |
| `man` | Affiche le manuel d'une commande | `man ls` (très utile !) |
| `exit` | Ferme le terminal ou la session | `exit` |

---

## 🔀 **Redirections et pipe**

| Symbole | Description | Exemple |
|---------|-------------|---------|
| `\|` | Redirige la sortie d'une commande vers une autre (pipe) | `cat fichier.txt \| grep "mot"` |
| `>` | Redirige la sortie vers un fichier (écrase) | `ls > liste.txt` |
| `>>` | Redirige la sortie vers un fichier (ajoute) | `echo "fin" >> liste.txt` |
| `<` | Utilise un fichier comme entrée | `sort < fichier.txt` |
| `2>` | Redirige les erreurs vers un fichier | `commande 2> erreurs.log` |
| `&>` | Redirige tout (stdout + stderr) | `commande &> tout.log` |

---

## 💡 **Conseils pratiques**

- Utilisez **Tab** pour l'autocomplétion.
- Utilisez `Ctrl + C` pour interrompre une commande en cours.
- Utilisez `Ctrl + Z` pour suspendre un processus.
- Utilisez `Ctrl + R` pour rechercher dans l'historique.
- Consultez `man <commande>` pour plus de détails.

---
Pour **supprimer un fichier** sous Linux, la commande est :

```bash
rm nom_du_fichier
```

---

## 📌 **Exemples courants**

| Commande | Description |
|----------|-------------|
| `rm fichier.txt` | Supprime le fichier **fichier.txt** |
| `rm -f fichier.txt` | Force la suppression (ignore les erreurs, ne demande pas de confirmation) |
| `rm -i fichier.txt` | Demande une confirmation avant de supprimer (interactif) |
| `rm -v fichier.txt` | Affiche ce qui est supprimé (verbose) |

---

## ⚠️ **Supprimer plusieurs fichiers**

```bash
rm fichier1.txt fichier2.txt fichier3.txt
```

```bash
rm *.log    # Supprime tous les fichiers se terminant par .log
```

```bash
rm fichier* # Supprime tous les fichiers commençant par "fichier"
```

---

## 🗑️ **Supprimer un répertoire (dossier)**

Pour supprimer un dossier **vide** :
```bash
rmdir dossier/
```

Pour supprimer un dossier **avec son contenu** (fichiers + sous-dossiers) :
```bash
rm -r dossier/
```

Pour forcer la suppression d'un dossier sans confirmation :
```bash
rm -rf dossier/
```

> ⚠️ **Attention** : `rm -rf` est très dangereux ! Il supprime tout sans demander de confirmation. Vérifiez toujours le chemin avant de l'utiliser.

---

## 🛡️ **Sécurité - Éviter les erreurs**

- Vérifiez toujours où vous êtes avant de supprimer :
  ```bash
  pwd
  ```

- Utilisez l'option `-i` pour être sûr :
  ```bash
  rm -i fichier.txt
  ```

- Pour supprimer un fichier qui commence par un **tiret** (`-`) :
  ```bash
  rm -- -fichier.txt
  ```

---

## ♻️ **Alternative plus sûre**

Si tu as peur de supprimer définitivement, tu peux déplacer le fichier vers la corbeille (si ton environnement le permet) :

```bash
mv fichier.txt ~/.local/share/Trash/files/
```

Ou utiliser la commande `trash` si installée :
```bash
trash fichier.txt
```

---

## ❓ **Si la suppression échoue (Permission denied)**

Tu n'as probablement pas les droits. Utilise `sudo` :
```bash
sudo rm fichier.txt
```

Ou change les permissions :
```bash
chmod +w fichier.txt   # ajoute le droit d'écriture
rm fichier.txt
```

---

**Rappel** : Une fois supprimé avec `rm`, c'est **définitif** (pas de corbeille). Fais attention ! 😉