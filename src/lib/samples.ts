import type { Diagram } from "./types";

export type Sample = { id: string; label: string; src: string; diagram: Diagram };

export const SAMPLES: Sample[] = [
  {
    id: "heart",
    label: "Human heart",
    src: "/samples/heart.svg",
    diagram: {
      title: "Sectional view of the human heart",
      subject: "Biology",
      isProcess: true,
      parts: [
        { id: "svc", name: "Vena cava", point: [175, 330], labelBox: [152, 92, 198, 218], labelSource: "printed", oneLine: "Big vein that brings deoxygenated blood from the body back to the right atrium.", flowOrder: 1, flowCaption: "Used blood comes back from the body through the vena cava." },
        { id: "ra", name: "Right atrium", point: [430, 355], labelBox: [382, 65, 428, 218], labelSource: "printed", oneLine: "Upper right chamber. It collects deoxygenated blood from the body.", flowOrder: 2, flowCaption: "It collects in the right atrium." },
        { id: "tv", name: "Tricuspid valve", point: [536, 382], labelBox: [577, 34, 623, 218], labelSource: "printed", oneLine: "Valve between right atrium and right ventricle. It stops blood flowing backwards.", flowOrder: 3, flowCaption: "It passes through the tricuspid valve." },
        { id: "rv", name: "Right ventricle", point: [700, 400], labelBox: [737, 41, 783, 218], labelSource: "printed", oneLine: "Lower right chamber. It pumps deoxygenated blood to the lungs.", flowOrder: 4, flowCaption: "The right ventricle pumps it out." },
        { id: "pa", name: "Pulmonary artery", point: [292, 520], labelBox: [217, 14, 263, 218], labelSource: "printed", oneLine: "Carries deoxygenated blood from the right ventricle to the lungs. The only artery with deoxygenated blood.", flowOrder: 5, flowCaption: "Off to the lungs to pick up oxygen." },
        { id: "pv", name: "Pulmonary veins", point: [462, 850], labelBox: [578, 781, 624, 979], labelSource: "printed", oneLine: "Bring oxygenated blood from the lungs back to the left atrium.", flowOrder: 6, flowCaption: "Oxygen-rich blood returns from the lungs." },
        { id: "la", name: "Left atrium", point: [415, 680], labelBox: [392, 788, 438, 926], labelSource: "printed", oneLine: "Upper left chamber. It receives oxygenated blood from the lungs.", flowOrder: 7, flowCaption: "It fills the left atrium." },
        { id: "bv", name: "Bicuspid valve", point: [518, 680], labelBox: [507, 788, 553, 965], labelSource: "printed", oneLine: "Valve between left atrium and left ventricle, also called the mitral valve. No backflow.", flowOrder: 8, flowCaption: "It passes through the bicuspid valve." },
        { id: "lv", name: "Left ventricle", point: [700, 660], labelBox: [737, 788, 783, 950], labelSource: "printed", oneLine: "Lower left chamber with the thickest wall. It pumps oxygenated blood to the whole body.", flowOrder: 9, flowCaption: "The left ventricle pumps hard." },
        { id: "ao", name: "Aorta", point: [185, 640], labelBox: [97, 698, 143, 775], labelSource: "printed", oneLine: "The largest artery. It carries oxygenated blood from the left ventricle to the body.", flowOrder: 10, flowCaption: "Out through the aorta to the whole body." },
        { id: "sep", name: "Septum", point: [700, 520], labelBox: [927, 324, 973, 423], labelSource: "printed", oneLine: "Muscular wall between the left and right sides. It keeps oxygenated and deoxygenated blood apart.", flowOrder: null, flowCaption: null },
      ],
    },
  },
  {
    id: "circuit",
    label: "Electric circuit",
    src: "/samples/circuit.svg",
    diagram: {
      title: "A simple electric circuit",
      subject: "Physics",
      isProcess: true,
      parts: [
        { id: "bat", name: "Cell", point: [485, 150], labelBox: [622, 32, 669, 95], labelSource: "printed", oneLine: "Source of electrical energy. Current leaves from its positive terminal, the longer line.", flowOrder: 1, flowCaption: "Current leaves the + terminal of the cell." },
        { id: "sw", name: "Switch", point: [248, 345], labelBox: [117, 298, 164, 392], labelSource: "printed", oneLine: "Opens or closes the circuit. Current flows only when it is closed.", flowOrder: 2, flowCaption: "The switch is closed, so the path is complete." },
        { id: "am", name: "Ammeter", point: [250, 530], labelBox: [119, 616, 166, 738], labelSource: "printed", oneLine: "Measures the current in amperes. Always connected in series.", flowOrder: 3, flowCaption: "The ammeter measures the current. It is in series." },
        { id: "res", name: "Resistor", point: [500, 850], labelBox: [599, 858, 646, 967], labelSource: "printed", oneLine: "Opposes the flow of current and controls how much current flows.", flowOrder: 4, flowCaption: "The resistor opposes the current." },
        { id: "bulb", name: "Bulb", point: [750, 500], labelBox: [867, 597, 914, 667], labelSource: "printed", oneLine: "Glows when current passes through its thin filament.", flowOrder: 5, flowCaption: "Current lights up the bulb." },
        { id: "wire", name: "Connecting wire", point: [650, 150], labelBox: [626, 250, 674, 452], labelSource: "printed", oneLine: "Usually copper. It carries current between parts with very little resistance.", flowOrder: 6, flowCaption: "The wire carries it back to the − terminal." },
        { id: "vm", name: "Voltmeter", point: [500, 700], labelBox: [477, 497, 524, 624], labelSource: "printed", oneLine: "Measures the potential difference across the resistor in volts. Always connected in parallel.", flowOrder: null, flowCaption: null },
      ],
    },
  },
  {
    id: "cell",
    label: "Plant cell",
    src: "/samples/cell.svg",
    diagram: {
      title: "A plant cell",
      subject: "Biology",
      isProcess: false,
      parts: [
        { id: "wall", name: "Cell wall", point: [330, 272], labelBox: [307, 69, 353, 183], labelSource: "printed", oneLine: "Rigid outer layer made of cellulose. It gives shape and protection. Only plant cells have it.", flowOrder: null, flowCaption: null },
        { id: "mem", name: "Cell membrane", point: [480, 287], labelBox: [457, 1, 503, 183], labelSource: "printed", oneLine: "Thin layer that controls what enters and leaves the cell. It is selectively permeable.", flowOrder: null, flowCaption: null },
        { id: "chl", name: "Chloroplast", point: [260, 345], labelBox: [177, 41, 223, 183], labelSource: "printed", oneLine: "Contains green chlorophyll and makes food by photosynthesis.", flowOrder: null, flowCaption: null },
        { id: "cyto", name: "Cytoplasm", point: [250, 460], labelBox: [92, 527, 138, 660], labelSource: "printed", oneLine: "Jelly-like fluid where the organelles sit and many reactions happen.", flowOrder: null, flowCaption: null },
        { id: "nuc", name: "Nucleus", point: [265, 600], labelBox: [207, 838, 253, 942], labelSource: "printed", oneLine: "Controls all cell activities. It holds the chromosomes, made of DNA.", flowOrder: null, flowCaption: null },
        { id: "vac", name: "Vacuole", point: [540, 520], labelBox: [497, 838, 543, 941], labelSource: "printed", oneLine: "Large sac that stores water, food and waste. It keeps the cell firm.", flowOrder: null, flowCaption: null },
        { id: "mito", name: "Mitochondria", point: [790, 660], labelBox: [767, 838, 813, 1001], labelSource: "printed", oneLine: "Powerhouse of the cell. It releases energy from food by respiration.", flowOrder: null, flowCaption: null },
      ],
    },
  },
];
