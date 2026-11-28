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
      "handle": "Handle clearance",
      "width_measured": "Width measured",
      "width": "Width",
      "height_measured": "Height measured",
      "height": "Height",
      "sill": "Sill"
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
      "to_sill": "line to the sill",
      "to_trim_bottom": "line to the bottom of the trim",
      "to_floor": "line to the floor"
    }
  },
  "fr": {
    "keys": {
      "room": "Nom de la pièce",
      "which": "Fenêtre",
      "covers": "Pour",
      "mount": "Type de montage",
      "depth": "Profondeur",
      "handle": "Dégagement de la poignée",
      "width_measured": "Largeur mesurée",
      "width": "Largeur",
      "height_measured": "Hauteur mesurée",
      "height": "Hauteur",
      "sill": "Rebord"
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
      "to_sill": "de la ligne jusqu’au rebord",
      "to_trim_bottom": "de la ligne jusqu’au bas du cadrage",
      "to_floor": "de la ligne jusqu’au plancher"
    }
  }
};
