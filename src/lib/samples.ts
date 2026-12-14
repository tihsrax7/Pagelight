import type { Diagram, LieRound } from "./types";

export type Sample = { id: string; label: string; src: string; diagram: Diagram; lie: LieRound[] };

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
    lie: [
      { question: "Which chamber pumps blood to the whole body?", truth: "The left ventricle. It has the thickest wall because it pushes blood through the aorta to the whole body.", lie: "The right ventricle. It is the strongest chamber because it sends blood to the whole body through the pulmonary artery.", trick: "Wrong side", proofPartId: "lv", fix: "Left side pumps to the body. Right side pumps to the lungs." },
      { question: "Which vessel carries deoxygenated blood away from the heart?", truth: "The pulmonary artery. It takes deoxygenated blood from the right ventricle to the lungs.", lie: "The pulmonary veins. Veins always carry deoxygenated blood, so they take it from the heart to the lungs.", trick: "Mixed-up rule", proofPartId: "pa", fix: "Arteries carry blood away from the heart, veins bring it back. The pulmonary artery is the one artery with deoxygenated blood." },
      { question: "Where does blood go right after the right atrium?", truth: "Down into the right ventricle, through the tricuspid valve.", lie: "Across into the left atrium, through the septum, so it can mix with fresh blood.", trick: "Wrong order", proofPartId: "tv", fix: "The septum is a solid wall and blood never crosses it. Right atrium, then tricuspid valve, then right ventricle." },
    ],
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
    lie: [
      { question: "Which instrument measures the current in this circuit?", truth: "The ammeter. It is connected in series, so all the current passes through it.", lie: "The voltmeter. It measures the current, which is why it sits right next to the resistor.", trick: "Swapped jobs", proofPartId: "am", fix: "Ammeter measures current and goes in series. Voltmeter measures potential difference and goes in parallel." },
      { question: "How is the voltmeter connected to the resistor?", truth: "In parallel, across the resistor, so it can measure the potential difference between its two ends.", lie: "In series with the resistor, so the current flows through the voltmeter first and then the resistor.", trick: "Mixed-up rule", proofPartId: "vm", fix: "A voltmeter is always connected in parallel across the part it measures." },
      { question: "From which terminal does conventional current leave the cell?", truth: "From the positive terminal, the longer line, and it comes back to the negative terminal.", lie: "From the negative terminal, the short thick line, because current is just the flow of electrons.", trick: "Mixed-up rule", proofPartId: "bat", fix: "Electrons move from minus to plus, but conventional current is taken from plus to minus." },
    ],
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
    lie: [
      { question: "Which part makes food for the plant cell?", truth: "The chloroplast. Its green chlorophyll traps sunlight to make food by photosynthesis.", lie: "The mitochondria. They make food from sunlight, which is why they are called the powerhouse.", trick: "Swapped jobs", proofPartId: "chl", fix: "Chloroplasts make food. Mitochondria release energy from that food." },
      { question: "Which part of this cell would you NOT find in an animal cell?", truth: "The cell wall. Only plant cells have this rigid layer made of cellulose.", lie: "The cell membrane. Animal cells skip it because they have no fixed shape to hold.", trick: "Made-up fact", proofPartId: "wall", fix: "Every cell has a cell membrane. Only plant cells have a cell wall." },
      { question: "Which part decides what enters and leaves the cell?", truth: "The cell membrane. It is selectively permeable, so it lets only some things through.", lie: "The cell wall. It is the gatekeeper that chooses which substances can pass inside.", trick: "Swapped jobs", proofPartId: "mem", fix: "The cell wall lets almost everything through and gives shape. The membrane is the real gatekeeper." },
    ],
  },
];
