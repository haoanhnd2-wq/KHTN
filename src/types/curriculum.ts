export type GradeLevel = 6 | 7 | 8 | 9;

export type LabSceneType =
  | 'states'
  | 'combustion'
  | 'mixture'
  | 'atom'
  | 'periodic'
  | 'molecule'
  | 'bond'
  | 'exothermic'
  | 'reaction_gas'
  | 'titration_ph'
  | 'precipitate'
  | 'metal_acid'
  | 'organic_chain'
  | 'polymer';

export type SlideVisualType =
  | 'hero'
  | 'objectives'
  | 'context'
  | 'concept_map'
  | 'atom_bohr'
  | 'phase_states'
  | 'periodic_grid'
  | 'bond_diagram'
  | 'separation_apparatus'
  | 'energy_profile'
  | 'ph_scale'
  | 'titration_setup'
  | 'gas_evolution'
  | 'precipitate_beaker'
  | 'metal_series'
  | 'organic_structure'
  | 'polymer_chain'
  | 'equation_board'
  | 'safety_rules'
  | 'comparison_table'
  | 'quiz_card'
  | 'mindmap'
  | 'application_grid'
  | 'stem_project'
  | 'checklist';

export type StudioTab = 'exam15' | 'exam45' | 'slides' | 'lab3d';

export type CognitiveLevel = 'NB' | 'TH' | 'VD' | 'VDC';

export interface LabConfig {
  sceneType: LabSceneType;
  title: string;
  description: string;
  equationHtml: string;
  equationPlain: string;
  observation: string;
  explanation: string;
  solutionColorHex: string;
  reactedColorHex: string;
  precipitateColorHex?: string;
  gasLabel?: string;
  defaultTemp: number;
  defaultConc: number;
  tempLabel: string;
  concLabel: string;
  atomProtons?: number;
  atomSymbol?: string;
  moleculeKind?: 'h2o' | 'co2' | 'ch4' | 'c2h4' | 'c2h5oh' | 'ch3cooh' | 'polymer' | 'nacl';
  isExothermic?: boolean;
  startPh?: number;
  endPh?: number;
}

export interface QuizQuestion {
  stemHtml: string;
  stemPlain: string;
  options: [string, string, string, string];
  correctIndex: number;
  level: CognitiveLevel;
  explanation: string;
}

export interface TrueFalseItem {
  stemHtml: string;
  stemPlain: string;
  statements: {
    label: 'a' | 'b' | 'c' | 'd';
    textHtml: string;
    textPlain: string;
    isTrue: boolean;
    level: CognitiveLevel;
    explanation: string;
  }[];
}

export interface ShortAnswerItem {
  stemHtml: string;
  stemPlain: string;
  answer: string;
  unit?: string;
  level: CognitiveLevel;
  solutionHtml: string;
}

export interface EssayItem {
  promptHtml: string;
  promptPlain: string;
  points: number;
  level: CognitiveLevel;
  rubricSteps: {
    criterionHtml: string;
    score: number;
  }[];
}

export interface LessonData {
  id: string;
  grade: GradeLevel;
  chapter: string;
  lessonNumber: string;
  title: string;
  shortTitle: string;
  periods: number;
  semester: 1 | 2;
  objectives: string[];
  keyConcepts: {
    title: string;
    summaryHtml: string;
    detailHtml: string;
  }[];
  formulas: {
    label: string;
    equationHtml: string;
    note: string;
  }[];
  comparisonRows: {
    criterion: string;
    colAHeader: string;
    colBHeader: string;
    colA: string;
    colB: string;
  }[];
  safetyNotes: string[];
  applications: {
    title: string;
    detail: string;
  }[];
  stemActivity: {
    title: string;
    goal: string;
    steps: string[];
  };
  warmupQuestion: string;
  commonMistakes: string[];
  mcqs: QuizQuestion[];
  trueFalse: TrueFalseItem;
  shortAnswers: ShortAnswerItem[];
  essays: EssayItem[];
  lab: LabConfig;
}

export interface SlideItem {
  index: number;
  stage: 'Khởi động' | 'Hình thành kiến thức' | 'Luyện tập' | 'Vận dụng' | 'Củng cố & Dặn dò';
  title: string;
  subtitle?: string;
  bullets: string[];
  formulaHtml?: string;
  visualType: SlideVisualType;
  visualCaption: string;
  speakerNotes: string;
  quizPreview?: QuizQuestion;
  comparison?: {
    colAHeader: string;
    colBHeader: string;
    rows: { criterion: string; colA: string; colB: string }[];
  };
}

export interface MatrixRow {
  topic: string;
  unit: string;
  nbMcq: number;
  nbTf: number;
  nbEssay: number;
  thMcq: number;
  thTf: number;
  thEssay: number;
  vdMcq: number;
  vdEssay: number;
  vdcEssay: number;
  totalPoints: number;
  percent: number;
}

export interface ExamData {
  type: '15' | '45';
  title: string;
  subtitle: string;
  durationMinutes: number;
  examCode: string;
  academicYear: string;
  schoolName: string;
  departmentName: string;
  provinceHeader: string;
  grade: GradeLevel;
  lessonTitle: string;
  chapter: string;
  matrix: MatrixRow[];
  specification: {
    topic: string;
    level: string;
    standard: string;
    questionRef: string;
  }[];
  partIMcq: QuizQuestion[];
  partIMcqPointsEach: number;
  partIITrueFalse?: TrueFalseItem;
  partIIShort?: ShortAnswerItem[];
  partIIIEssays: EssayItem[];
  totalPoints: number;
}
