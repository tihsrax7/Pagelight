import type { Diagram, LieRound } from "./types";

/** Sample diagrams. The parts were read by Gemini from these images, then checked by hand. */
export type Sample = {
  id: string;
  label: string;
  src: string;
  aspect: number;
  diagram: Diagram;
  lie: LieRound[];
};

export const SAMPLES: Sample[] = [
  {
    id: "heart",
    label: "Human heart",
    src: "/samples/heart.jpg",
    aspect: 0.6664,
    diagram: {
      title: "The human heart",
      subject: "Biology",
      isProcess: true,
      parts: [
        {
          id: "superior-vena-cava",
          name: "Superior vena cava",
          point: [220, 276],
          labelBox: [174, 28, 258, 195],
          labelSource: "printed",
          oneLine:
            "Big vein that brings deoxygenated blood from the upper body into the right atrium.",
          flowOrder: 1,
          flowCaption: "Deoxygenated blood enters from upper body",
        },
        {
          id: "inferior-vena-cava",
          name: "Inferior vena cava",
          point: [719, 254],
          labelBox: [709, 36, 792, 201],
          labelSource: "printed",
          oneLine:
            "Big vein that brings deoxygenated blood from the lower body into the right atrium.",
          flowOrder: 2,
          flowCaption: "Deoxygenated blood enters from lower body",
        },
        {
          id: "right-atrium",
          name: "Right atrium",
          point: [399, 283],
          labelBox: [394, 23, 440, 169],
          labelSource: "printed",
          oneLine:
            "Upper right chamber. It collects deoxygenated blood coming back from the body.",
          flowOrder: 3,
          flowCaption: "Receives deoxygenated blood",
        },
        {
          id: "tricuspid-valve",
          name: "Tricuspid valve",
          point: [478, 335],
          labelBox: [478, 20, 542, 165],
          labelSource: "printed",
          oneLine:
            "Valve between the right atrium and right ventricle. It stops blood flowing backwards.",
          flowOrder: 4,
          flowCaption: "Blood passes through to right ventricle",
        },
        {
          id: "right-ventricle",
          name: "Right ventricle",
          point: [587, 364],
          labelBox: [619, 44, 665, 199],
          labelSource: "printed",
          oneLine:
            "Lower right chamber. It pumps deoxygenated blood to the lungs.",
          flowOrder: 5,
          flowCaption: "Pumps deoxygenated blood toward lungs",
        },
        {
          id: "pulmonary-valve",
          name: "Pulmonary valve",
          point: [408, 448],
          labelBox: [753, 370, 807, 544],
          labelSource: "printed",
          oneLine:
            "Opens to let blood go from the right ventricle into the pulmonary artery, then shuts.",
          flowOrder: 6,
          flowCaption: "Blood passes into pulmonary artery",
        },
        {
          id: "pulmonary-artery",
          name: "Pulmonary artery",
          point: [239, 696],
          labelBox: [190, 777, 251, 959],
          labelSource: "printed",
          oneLine:
            "Carries deoxygenated blood to the lungs. The only artery with deoxygenated blood.",
          flowOrder: 7,
          flowCaption: "Carries deoxygenated blood to lungs",
        },
        {
          id: "pulmonary-veins",
          name: "Pulmonary veins",
          point: [304, 715],
          labelBox: [298, 786, 360, 966],
          labelSource: "printed",
          oneLine:
            "Bring oxygen-rich blood from the lungs back to the left atrium.",
          flowOrder: 8,
          flowCaption: "Oxygenated blood returns from lungs",
        },
        {
          id: "left-atrium",
          name: "Left atrium",
          point: [396, 638],
          labelBox: [392, 788, 437, 933],
          labelSource: "printed",
          oneLine:
            "Upper left chamber. It receives oxygen-rich blood from the lungs.",
          flowOrder: 9,
          flowCaption: "Receives oxygenated blood",
        },
        {
          id: "mitral-valve",
          name: "Mitral (bicuspid) valve",
          point: [453, 629],
          labelBox: [480, 788, 542, 978],
          labelSource: "printed",
          oneLine:
            "Valve between the left atrium and left ventricle. No backflow allowed.",
          flowOrder: 10,
          flowCaption: "Blood passes through to left ventricle",
        },
        {
          id: "left-ventricle",
          name: "Left ventricle",
          point: [602, 655],
          labelBox: [619, 788, 665, 924],
          labelSource: "printed",
          oneLine:
            "Lower left chamber with the thickest wall. It pumps oxygen-rich blood to the whole body.",
          flowOrder: 11,
          flowCaption: "Pumps oxygenated blood toward aorta",
        },
        {
          id: "aortic-valve",
          name: "Aortic valve",
          point: [426, 540],
          labelBox: [753, 589, 807, 729],
          labelSource: "printed",
          oneLine:
            "Opens to let blood go from the left ventricle into the aorta, then shuts.",
          flowOrder: 12,
          flowCaption: "Blood passes into aorta",
        },
        {
          id: "aorta",
          name: "Aorta",
          point: [188, 492],
          labelBox: [117, 617, 163, 770],
          labelSource: "printed",
          oneLine:
            "The largest artery. It carries oxygen-rich blood from the left ventricle to the body.",
          flowOrder: 13,
          flowCaption: "Carries oxygenated blood to rest of body",
        },
      ],
    },
    lie: [
      {
        question: "Which chamber pumps blood to the whole body?",
        truth:
          "The left ventricle. It has the thickest wall because it pushes blood through the aorta to the whole body.",
        lie: "The right ventricle. It is the strongest chamber because it sends blood to the whole body through the pulmonary artery.",
        trick: "Wrong side",
        proofPartId: "left-ventricle",
        fix: "Left side pumps to the body. Right side pumps to the lungs.",
      },
      {
        question:
          "Which vessel carries deoxygenated blood away from the heart?",
        truth:
          "The pulmonary artery. It takes deoxygenated blood from the right ventricle to the lungs.",
        lie: "The pulmonary veins. Veins always carry deoxygenated blood, so they take it from the heart to the lungs.",
        trick: "Mixed-up rule",
        proofPartId: "pulmonary-artery",
        fix: "Arteries carry blood away from the heart, veins bring it back. The pulmonary artery is the one artery with deoxygenated blood.",
      },
      {
        question: "Which valve does blood pass right after the right atrium?",
        truth: "The tricuspid valve, which leads into the right ventricle.",
        lie: "The mitral valve, which takes blood straight across into the left ventricle.",
        trick: "Wrong order",
        proofPartId: "tricuspid-valve",
        fix: "Blood never crosses from right to left inside the heart. Right atrium, then tricuspid valve, then right ventricle.",
      },
    ],
  },
  {
    id: "circuit",
    label: "Electric circuit",
    src: "/samples/circuit.jpg",
    aspect: 1.6304,
    diagram: {
      title: "A simple electric circuit",
      subject: "Physics",
      isProcess: true,
      parts: [
        {
          id: "battery",
          name: "Battery",
          point: [823, 478],
          labelBox: [896, 456, 933, 545],
          labelSource: "printed",
          oneLine:
            "Gives the push (potential difference) that makes current flow around the circuit.",
          flowOrder: 1,
          flowCaption:
            "Provides power and drives electric current through the circuit",
        },
        {
          id: "resistor",
          name: "Resistor",
          point: [421, 281],
          labelBox: [486, 233, 513, 331],
          labelSource: "printed",
          oneLine: "Opposes the current and controls how much of it flows.",
          flowOrder: 2,
          flowCaption: "Resists and controls the amount of electric current",
        },
        {
          id: "bulb",
          name: "Bulb",
          point: [245, 537],
          labelBox: [90, 513, 117, 566],
          labelSource: "printed",
          oneLine:
            "Glows when current passes through its thin filament, turning electrical energy into light.",
          flowOrder: 3,
          flowCaption:
            "Converts electrical energy into light when current flows through",
        },
        {
          id: "switch",
          name: "Switch",
          point: [330, 725],
          labelBox: [395, 686, 423, 765],
          labelSource: "printed",
          oneLine:
            "Opens or closes the circuit. Current flows only when it is closed.",
          flowOrder: 4,
          flowCaption: "Controls the flow by opening or closing the circuit",
        },
      ],
    },
    lie: [
      {
        question: "Which part turns electrical energy into light?",
        truth: "The bulb. Current heats its thin filament until it glows.",
        lie: "The resistor. It glows when it slows the current down, and the bulb only shows that light.",
        trick: "Swapped jobs",
        proofPartId: "bulb",
        fix: "The bulb gives light. The resistor only limits how much current flows.",
      },
      {
        question: "Which part gives the push that makes current flow?",
        truth:
          "The battery. It gives the potential difference that drives current around the circuit.",
        lie: "The switch. Closing it creates the current, and the battery just stores it.",
        trick: "Made-up fact",
        proofPartId: "battery",
        fix: "The battery is the source. The switch only completes or breaks the path.",
      },
      {
        question: "Which part controls how much current flows?",
        truth: "The resistor. It opposes the current, so less of it flows.",
        lie: "The switch. Turning it halfway lets half the current through.",
        trick: "Made-up fact",
        proofPartId: "resistor",
        fix: "A switch is only on or off. A resistor sets how much current flows.",
      },
    ],
  },
  {
    id: "cell",
    label: "Plant cell",
    src: "/samples/cell.jpg",
    aspect: 1.0,
    diagram: {
      title: "A plant cell",
      subject: "Biology",
      isProcess: false,
      parts: [
        {
          id: "chloroplasts",
          name: "Chloroplasts",
          point: [316, 396],
          labelBox: [172, 160, 204, 349],
          labelSource: "printed",
          oneLine:
            "Green organelles with chlorophyll. They make food by photosynthesis.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "mitochondria",
          name: "Mitochondria",
          point: [376, 310],
          labelBox: [259, 74, 292, 263],
          labelSource: "printed",
          oneLine:
            "Powerhouse of the cell. Releases energy from food by respiration.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "nucleus",
          name: "Nucleus",
          point: [450, 403],
          labelBox: [404, 62, 437, 200],
          labelSource: "printed",
          oneLine: "Control centre of the cell. It holds the DNA.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "nucleolus",
          name: "Nucleolus",
          point: [462, 447],
          labelBox: [463, 63, 495, 207],
          labelSource: "printed",
          oneLine: "Dense spot inside the nucleus that makes ribosomes.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "nuclear-envelope",
          name: "Nuclear envelope",
          point: [528, 335],
          labelBox: [512, 70, 568, 194],
          labelSource: "printed",
          oneLine:
            "Double membrane around the nucleus, with pores to let things in and out.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "cell-wall",
          name: "Cell wall",
          point: [595, 241],
          labelBox: [597, 42, 630, 192],
          labelSource: "printed",
          oneLine:
            "Rigid outer layer made of cellulose. Gives shape and support. Only in plant cells.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "cell-membrane",
          name: "Cell membrane",
          point: [638, 282],
          labelBox: [723, 52, 756, 248],
          labelSource: "printed",
          oneLine:
            "Thin layer inside the wall that controls what enters and leaves the cell.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "central-vacuole",
          name: "Central vacuole",
          point: [308, 603],
          labelBox: [157, 543, 190, 781],
          labelSource: "printed",
          oneLine: "Big sac of cell sap. Stores water and keeps the cell firm.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "ribosomes",
          name: "Ribosomes",
          point: [303, 688],
          labelBox: [214, 762, 247, 911],
          labelSource: "printed",
          oneLine: "Tiny grains that make proteins.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "cytoplasm",
          name: "Cytoplasm",
          point: [357, 701],
          labelBox: [288, 792, 321, 942],
          labelSource: "printed",
          oneLine:
            "Jelly-like fluid where organelles sit and many reactions happen.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "rough-er",
          name: "Rough endoplasmic reticulum",
          point: [435, 608],
          labelBox: [363, 804, 437, 954],
          labelSource: "printed",
          oneLine:
            "Membrane network covered with ribosomes. Helps make and move proteins.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "smooth-er",
          name: "Smooth endoplasmic reticulum",
          point: [474, 597],
          labelBox: [486, 804, 560, 954],
          labelSource: "printed",
          oneLine:
            "Membrane network without ribosomes. Makes fats and removes poisons.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "golgi-apparatus",
          name: "Golgi apparatus",
          point: [583, 655],
          labelBox: [584, 804, 638, 954],
          labelSource: "printed",
          oneLine: "Packs and sends out materials made in the cell.",
          flowOrder: null,
          flowCaption: null,
        },
        {
          id: "peroxisome",
          name: "Peroxisome",
          point: [691, 568],
          labelBox: [892, 532, 927, 698],
          labelSource: "printed",
          oneLine: "Small sac of enzymes that breaks down harmful substances.",
          flowOrder: null,
          flowCaption: null,
        },
      ],
    },
    lie: [
      {
        question: "Which part makes food for the plant cell?",
        truth:
          "The chloroplasts. Their green chlorophyll traps sunlight to make food by photosynthesis.",
        lie: "The mitochondria. They make food from sunlight, which is why they are called the powerhouse.",
        trick: "Swapped jobs",
        proofPartId: "chloroplasts",
        fix: "Chloroplasts make food. Mitochondria release energy from that food.",
      },
      {
        question: "Which part would you NOT find in an animal cell?",
        truth:
          "The cell wall. Only plant cells have this rigid layer made of cellulose.",
        lie: "The cell membrane. Animal cells skip it because they have no fixed shape to hold.",
        trick: "Made-up fact",
        proofPartId: "cell-wall",
        fix: "Every cell has a cell membrane. Only plant cells have a cell wall.",
      },
      {
        question: "Which part decides what enters and leaves the cell?",
        truth:
          "The cell membrane. It is selectively permeable, so only some things get through.",
        lie: "The cell wall. It is the gatekeeper that chooses which substances can pass inside.",
        trick: "Swapped jobs",
        proofPartId: "cell-membrane",
        fix: "The cell wall lets almost everything through and gives shape. The membrane is the real gatekeeper.",
      },
    ],
  },
];
