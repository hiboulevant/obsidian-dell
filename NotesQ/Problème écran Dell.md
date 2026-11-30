---
tags:
linux_écran_Dell
écran_Dell
IA _copié_collé_
IA_copié
---
# Problème écran Dell
Voici le code complet prêt à être copié-collé dans votre application Obsidian.

Dans linux Ubuntu français 26.04 le système gèle. Bien que j'ai fermé la mise en veuille dans paramètre, dès que je suis inactif plus que 10 minutes le système bloque.

# Résolution du gel système sur Ubuntu 26.04 (Intel HD Graphics 530)

## Problème rencontré
Le système Ubuntu 26.04 gèle complètement après 10 minutes d'inactivité, même si la mise en veille classique a été désactivée dans les paramètres.

## Cause du bogue
Le blocage est lié à la puce graphique intégrée **Intel® HD Graphics 530 (génération Skylake)**. Lorsque le système tente d'éteindre l'écran (fonction *Écran noir*), le processeur graphique descend dans un mode d'économie d'énergie trop profond. La baisse brutale du voltage provoque alors un gel matériel immédiat de la puce.

---

## Solution : Configuration du chargeur de démarrage (GRUB)

Cette manipulation empêche la puce Intel de tomber dans un sommeil trop profond lors de l'inactivité et stabilise l'affichage.

### Étape 1 : Modifier le fichier de configuration
1. Ouvrez un **Terminal** (`Ctrl` + `Alt` + `T`).
2. Ouvrez le fichier de configuration du démarrage avec cette commande :
   ```bash
   sudo nano /etc/default/grub
   ```
3. Entrez votre mot de passe administrateur.

### Étape 2 : Ajouter les paramètres correctifs
1. Cherchez la ligne suivante :
   `GRUB_CMDLINE_LINUX_DEFAULT="quiet splash"`
2. Modifiez-la pour y ajouter les options de gestion d'énergie d'Intel. Elle doit devenir exactement :
   ```text
   GRUB_CMDLINE_LINUX_DEFAULT="quiet splash intel_idle.max_cstate=1 i915.enable_dc=0 i915.enable_psr=0"
   ```

> [!NOTE] Explication des paramètres
> * ** `intel_idle.max_cstate=1` ** : Limite la profondeur du sommeil du processeur au repos.
> * ** `i915.enable_dc=0` ** et ** `i915.enable_psr=0` ** : Désactivent les fonctions d'économie d'énergie de l'affichage Intel qui causent le bogue.

### Étape 3 : Enregistrer et appliquer
1. Sauvegardez le fichier dans l'éditeur Nano : ** `Ctrl` + `O` ** puis `Entrée`.
2. Quittez l'éditeur : ** `Ctrl` + `X` **.
3. Forcez le système à prendre en compte les changements :
   ```bash
   sudo update-grub
   ```
4. **Redémarrez** votre ordinateur.

---

## Réactivation de l'écran de veille
Une fois cette modification appliquée et le système redémarré, la cause racine du problème est corrigée. Vous pouvez réactiver les options d'inactivité en toute sécurité :

1. Allez dans les **Paramètres** d'Ubuntu -> **Énergie**.
2. À la ligne **Écran noir** (Blank Screen), réactivez le délai souhaité (ex: 10 minutes).
3. *(Optionnel)* Réactivez le verrouillage automatique dans **Confidentialité et sécurité** -> **Verrouillage de l'écran**.

---

## Astuce de secours en cas de gel (R.E.I.S.U.B.)
Si jamais le système gèle à nouveau pour une autre raison, évitez de couper le courant brutalement. Utilisez la méthode de secours Linux pour redémarrer proprement :

1. Maintenez enfoncées les touches ** `Alt` ** + ** `Impr. Écran` ** (SysRq).
2. Tout en les maintenant, tapez lentement (une seconde par lettre) la suite suivante : ** `R` `E` `I` `S` `U` `B` **.
3. L'ordinateur va redémarrer de manière sécurisée sans corrompre vos fichiers.

