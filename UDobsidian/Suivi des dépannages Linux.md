# Suivi des dépannages Linux

# 💻 Tableau de bord : Dépannages Linux

Ce tableau regroupe automatiquement toutes vos fiches techniques grâce au tag `#linux`.

```dataview
TABLE système AS "Système", statut AS "Statut", date AS "Date de résolution"
FROM #linux
SORT date DESC
```
