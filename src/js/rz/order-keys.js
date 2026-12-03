// The order properties' keys and words in both languages, so a line written in either can be read back
// (cart-model rebuildWindow). Copied from the locales; order-keys.test.js fails when they drift apart.
export const ORDER_LABELS = {
  "en": {
    "keys": {
      "room": "Room name",
      "which": "Window",
      "covers": "Covers",
      "mount": "Mount Type",
      "depth": "Depth",
      "width_measured": "Width measured",
      "width": "Width",
      "height_measured": "Height measured",
      "height": "Height",
      "sill": "Sill",
      "track": "Track",
      "entry": "Measured with"
    },
    "words": {
      "inside": "Inside",
      "outside": "Outside",
      "window": "Window",
      "patio": "Patio door",
      "yes": "Yes",
      "no": "No",
      "na": "N/A",
      "across_trim": "across the trim",
      "across_casing": "across the casing",
      "to_sill": "from the top of the trim to the sill",
      "to_trim_bottom": "from the top of the trim to its bottom edge",
      "to_floor": "from the top of the casing to the floor",
      "curtain": "Curtain",
      "wall": "On the wall",
      "ceiling": "On the ceiling",
      "mark_to_floor": "from the mark to the floor",
      "ceiling_to_floor": "from the ceiling to the floor",
      "expert_entry": "Measurements entered directly",
      "from_trim_top": "from the top of the trim"
    }
  },
  "fr": {
    "keys": {
      "room": "Nom de la pièce",
      "which": "Fenêtre",
      "covers": "Pour",
      "mount": "Type de montage",
      "depth": "Profondeur",
      "width_measured": "Largeur mesurée",
      "width": "Largeur",
      "height_measured": "Hauteur mesurée",
      "height": "Hauteur",
      "sill": "Rebord",
      "track": "Rail",
      "entry": "Mesuré avec"
    },
    "words": {
      "inside": "Intérieur",
      "outside": "Extérieur",
      "window": "Fenêtre",
      "patio": "Porte-patio",
      "yes": "Oui",
      "no": "Non",
      "na": "S.O.",
      "across_trim": "d’un bord à l’autre du cadrage",
      "across_casing": "d’un bord à l’autre du cadrage",
      "to_sill": "du haut du cadrage jusqu’au rebord",
      "to_trim_bottom": "du haut du cadrage jusqu’à son bord du bas",
      "to_floor": "du haut du cadrage jusqu’au plancher",
      "curtain": "Rideau",
      "wall": "Au mur",
      "ceiling": "Au plafond",
      "mark_to_floor": "du repère jusqu’au plancher",
      "ceiling_to_floor": "du plafond jusqu’au plancher",
      "expert_entry": "Mesures entrées directement",
      "from_trim_top": "à partir du haut du cadrage"
    }
  }
};

// Words an order line was once written with, still read back for blinds already in a cart.
export const FORMER_WORDS = { expert_entry: ['Expert entry', 'Saisie experte'] };
