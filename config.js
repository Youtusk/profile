/**
 * YOUTUSK — Configuration du profil & synchronisation Discord (Lanyard)
 */
window.YOUTUSK_CONFIG = {
  profile: {
    displayName: "Youtusk",
    username: "youtusk",
    discordUserId: "966359104631214150",
    discordProfileUrl: "https://discord.com/users/966359104631214150",
    role: "Fondateur · Projet confidentiel (IA & Web)",
    bio: "Je bâtis actuellement un projet confidentiel autour de l'IA, en parallèle de mes outils web natifs. Passionné d'aviation militaire française, de Linux et de machines électriques haute tension.",
    timezoneLabel: "Europe/Paris",
    timezone: "Europe/Paris",
    joinedDiscord: "Avr. 2022",
    fallbackAvatar: "assets/avatar.png",
    fallbackBanner: "assets/banner.png"
  },

  projects: [
    {
      id: "stealth",
      name: "Projet Confidentiel",
      category: "En développement",
      featured: true,
      stealth: true,
      url: null,
      host: "Fondateur · Annonce à venir",
      description: "Nouveau projet en cours de construction. Architecture privée, aucun détail public pour le moment.",
      stack: ["IA", "Architecture", "Confidentiel"]
    },
    {
      id: "yt-extractor",
      name: "YouTube 4K Extractor",
      category: "Outil Web",
      featured: false,
      url: "https://youtusk.github.io/yt-thumbnail-grabber/",
      host: "youtusk.github.io/yt-thumbnail-grabber",
      description: "Extraction directe de miniatures YouTube en qualité maximale 4K HD, gratuit et sans inscription.",
      stack: ["4K HD", "Client-side"]
    },
    {
      id: "linkedin-formatter",
      name: "LinkedIn Pro Formatter",
      category: "Outil Web",
      featured: false,
      url: "https://youtusk.github.io/linkedin-formatter/",
      host: "youtusk.github.io/linkedin-formatter",
      description: "Mise en forme typographique instantanée pour publications (gras, italique, structure claire).",
      stack: ["Unicode", "Client-side"]
    },
    {
      id: "entretenir-velo",
      name: "EntretenirMonVelo",
      category: "Guide Pratique",
      featured: false,
      url: "https://youtusk.github.io/EntretenirMonVelo/",
      host: "youtusk.github.io/EntretenirMonVelo",
      description: "Guide clair pour entretenir et réparer son vélo soi-même en moins de 15 minutes.",
      stack: ["Guide", "Mécanique"]
    }
  ],

  socials: [
    {
      id: "discord",
      name: "Discord",
      handle: "@youtusk",
      actionLabel: "Copier",
      url: "https://discord.com/users/966359104631214150",
      copyValue: "youtusk",
      copyPrimary: true
    },
    {
      id: "github",
      name: "GitHub",
      handle: "github.com/Youtusk",
      actionLabel: "Ouvrir",
      url: "https://github.com/Youtusk",
      copyPrimary: false
    },
    {
      id: "youtube",
      name: "YouTube",
      handle: "@youtusk",
      actionLabel: "Ouvrir",
      url: "https://www.youtube.com/@youtusk",
      copyPrimary: false
    },
    {
      id: "twitch",
      name: "Twitch",
      handle: "youtusk_",
      actionLabel: "Ouvrir",
      url: "https://www.twitch.tv/youtusk_",
      copyPrimary: false
    },
    {
      id: "xbox",
      name: "Xbox",
      handle: "youtuskYT",
      actionLabel: "Copier",
      url: null,
      copyValue: "youtuskYT",
      copyPrimary: true
    }
  ],

  interests: [
    {
      domain: "IA & Modèles",
      title: "LLM Locaux, Cloud & Architectures",
      detail: "Fonctionnement interne des modèles, inférence locale et cloud, agents et veille technique sur tout l'écosystème IA."
    },
    {
      domain: "Aéronautique",
      title: "Dassault Rafale C/M",
      detail: "Aviation militaire française, cellule delta-canard, biréacteur M88 et simulation tactique."
    },
    {
      domain: "Mobilité",
      title: "Dualtron Electric",
      detail: "Trottinettes électriques haute tension, couple instantané et conduite sportive."
    },
    {
      domain: "Endurance",
      title: "Course, Cardio & Exploration",
      detail: "Course à pied, entraînement cardio et exploration en extérieur — discipline individuelle, endurance et terrain."
    },
    {
      domain: "Environnement",
      title: "Arch Linux & Code Natif",
      detail: "Système minimaliste, scripting Python, web pur HTML/CSS/JS sans dépendances lourdes."
    }
  ],

  games: [
    {
      name: "War Thunder",
      genre: "Aviation & Blindés",
      tag: "Principal",
      primary: true
    },
    {
      name: "Counter-Strike 2",
      genre: "FPS Tactique",
      tag: "Compétitif",
      primary: false
    },
    {
      name: "Minecraft",
      genre: "Survie & Redstone",
      tag: "Survie",
      primary: false
    },
    {
      name: "Lethal Company",
      genre: "Expéditions Co-op",
      tag: "Co-op",
      primary: false
    },
    {
      name: "Roblox",
      genre: "Expériences & Multi",
      tag: "Multi",
      primary: false
    },
    {
      name: "Fortnite",
      genre: "Battle Royale",
      tag: "Action",
      primary: false
    }
  ]
};
