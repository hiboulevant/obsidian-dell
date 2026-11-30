## **Wayland**

#wayland #gnome #problème_graphique #Ubuntu

Comme vous êtes sur **Ubuntu 26.04 avec GNOME 50**, le système est très récent (presque expérimental). Si une autre application refuse de s'afficher ou de se lancer :

1. **Le réflexe Wayland :** Essayez toujours de la lancer avec l'option `--disable-gpu` dans le terminal. Si elle se lance, c'est que le pilote graphique "discute" mal avec Wayland.
2. **Le fichier .desktop :** Comme nous l'avons fait, créer le raccourci dans `~/.local/share/applications/` sera toujours la méthode la plus efficace pour contourner les bugs du menu principal.

Comme vous êtes sur **Ubuntu 26.04 avec GNOME 50**, le système est très récent (presque expérimental). Si une autre application refuse de s'afficher ou de se lancer :

1. **Le réflexe Wayland :** Essayez toujours de la lancer avec l'option `--disable-gpu` dans le terminal. Si elle se lance, c'est que le pilote graphique "discute" mal avec Wayland.
2. **Le fichier .desktop :** Comme nous l'avons fait, créer le raccourci dans `~/.local/share/applications/` sera toujours la méthode la plus efficace pour contourner les bugs du menu principal.