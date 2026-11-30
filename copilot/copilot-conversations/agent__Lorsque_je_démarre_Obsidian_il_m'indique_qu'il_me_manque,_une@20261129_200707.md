---
epoch: 1796000827664
mode: agent
backendId: opencode
sessionId: ses_dd603b597ffe7TjJt12OWouqnw
model: '{"baseModelId":"opencode/beam-free","effort":"low"}'
tags:
  - copilot-conversation
topic: Clé API manquante dans Obsidian
usage: '{"usedTokens":14587,"contextWindow":1048576,"updatedAt":1796001559175}'
lastAccessedAt: 1796010502600
---

**user**: Lorsque je démarre Obsidian il m'indique qu'il me manque, une API Key.  Mais je ne trouve pas où est cette erreur.
[Timestamp: 2026/11/29 20:07:07]

**ai**: Voici ce que j'ai trouvé. Dans la configuration du plugin **Copilot** (`.obsidian-windows/plugins/copilot/data.json`) :

- Le modèle par défaut est défini sur `gpt-5.5|openai` (ligne 27)
- Mais la clé API OpenAI (`openAIApiKey`) est **vide** (ligne 5)

C'est ce qui déclenche le message d'erreur au démarrage : Obsidian/Copilot essaie d'utiliser le modèle OpenAI par défaut, mais aucune clé API OpenAI n'est configurée.

**Solutions possibles :**

1. **Ajouter une clé API OpenAI** dans les paramètres du plugin Copilot → sélectionner le fournisseur OpenAI → entrer la clé.
2. **Changer le modèle par défaut** vers un fournisseur pour lequel vous avez déjà une clé (par exemple DeepSeek — vous avez une clé `sk-dc01...` — ou Google via la clé `AIzaSy...`, ou GitHub Copilot qui est déjà connecté).

Vous pouvez modifier directement le fichier `data.json` : changez `"defaultModelKey": "gpt-5.5|openai"` en `"defaultModelKey": "deepseek-chat|deepseek"` (ou un autre modèle disponible), ou bien renseignez `"openAIApiKey"`.

Souhaitez-vous que je modifie la configuration pour utiliser un modèle dont vous possédez déjà la clé ?
<!-- copilot-message {"tools":["grep (search)","read (read): .obsidian-windows/plugins/copilot/data.json","grep (search): .obsidian-windows/plugins/copilot/data.json"]} -->
[Timestamp: 2026/11/29 20:07:07]

**user**: oui prenons DeepSeek
[Timestamp: 2026/11/29 20:14:50]

**ai**: C'est fait. Le modèle par défaut est maintenant `deepseek-chat|deepseek`, et votre clé DeepSeek (`sk-dc01b73c185a4d33ae838ad1a7504aea`) est déjà configurée. Le message d'erreur sur la clé API manquante ne devrait plus apparaître au démarrage d'Obsidian.

Redémarrez Obsidian pour que le changement prenne effet.
<!-- copilot-message {"tools":["edit (edit): .obsidian-windows/plugins/copilot/data.json"]} -->
[Timestamp: 2026/11/29 20:14:50]

**user**: Même problème!
[Timestamp: 2026/11/29 20:18:51]

**ai**: J'ai trouvé la cause : il y a **deux dossiers de configuration** Obsidian (`.obsidian` et `.obsidian-windows`), et c'est `.obsidian` qui est actuellement utilisé. Son `defaultModelKey` était vide. Je l'ai réglé sur `deepseek-chat|deepseek` (votre clé DeepSeek est déjà présente). Redémarrez Obsidian.
<!-- copilot-message {"tools":["grep (search): .obsidian","grep (search): .obsidian/plugins/copilot/data.json","edit (edit): .obsidian/plugins/copilot/data.json"]} -->
[Timestamp: 2026/11/29 20:18:51]