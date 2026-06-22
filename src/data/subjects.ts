import { BookOpen, Calculator, Cpu, FlaskConical, Globe, PenTool, Scale, Zap } from 'lucide-react';

export const subjectsData = {
    biology: {
        name: 'Biology',
        icon: FlaskConical, // Using Flask as placeholder
        color: 'from-green-500 to-emerald-500',
        description: 'Study of life and living organisms.',
        chapters: [
            { id: 'cell-structure', name: 'Cell Structure and Function', mcqCount: 120 },
            { id: 'biological-molecules', name: 'Biological Molecules', mcqCount: 95 },
            { id: 'enzymes', name: 'Enzymes', mcqCount: 80 },
            { id: 'bioenergetics', name: 'Bioenergetics', mcqCount: 110 },
            { id: 'biodiversity', name: 'Biodiversity', mcqCount: 75 },
            { id: 'kingdom-animalia', name: 'Kingdom Animalia', mcqCount: 150 },
            { id: 'nutrition', name: 'Nutrition', mcqCount: 90 },
            { id: 'gaseous-exchange', name: 'Gaseous Exchange', mcqCount: 60 },
        ]
    },
    physics: {
        name: 'Physics',
        icon: Zap,
        color: 'from-yellow-500 to-orange-500',
        description: 'Matter, energy, and the fundamental forces of nature.',
        chapters: [
            { id: 'measurements', name: 'Measurements', mcqCount: 50 },
            { id: 'vectors-equilibrium', name: 'Vectors and Equilibrium', mcqCount: 80 },
            { id: 'motion-force', name: 'Motion and Force', mcqCount: 120 },
            { id: 'work-energy', name: 'Work and Energy', mcqCount: 100 },
            { id: 'circular-motion', name: 'Circular Motion', mcqCount: 70 },
            { id: 'fluid-dynamics', name: 'Fluid Dynamics', mcqCount: 60 },
            { id: 'oscillations', name: 'Oscillations', mcqCount: 85 },
            { id: 'waves', name: 'Waves', mcqCount: 90 },
        ]
    },
    chemistry: {
        name: 'Chemistry',
        icon: FlaskConical,
        color: 'from-green-500 to-emerald-500',
        description: 'Composition, structure, properties, and change of matter.',
        chapters: [
            { id: 'stoichiometry', name: 'Stoichiometry', mcqCount: 80 },
            { id: 'atomic-structure', name: 'Atomic Structure', mcqCount: 110 },
            { id: 'theories-covalent-bonding', name: 'Theories of Covalent Bonding', mcqCount: 95 },
            { id: 'gases', name: 'Gases', mcqCount: 70 },
            { id: 'liquids-solids', name: 'Liquids and Solids', mcqCount: 85 },
            { id: 'chemical-equilibrium', name: 'Chemical Equilibrium', mcqCount: 100 },
            { id: 'reaction-kinetics', name: 'Reaction Kinetics', mcqCount: 75 },
            { id: 'thermochemistry', name: 'Thermochemistry', mcqCount: 60 },
        ]
    },
    mathematics: {
        name: 'Mathematics',
        icon: Calculator,
        color: 'from-blue-500 to-indigo-500',
        description: 'Numbers, structure, space, and change.',
        chapters: [
            { id: 'number-systems', name: 'Number Systems', mcqCount: 60 },
            { id: 'sets-functions-groups', name: 'Sets, Functions and Groups', mcqCount: 80 },
            { id: 'matrices-determinants', name: 'Matrices and Determinants', mcqCount: 90 },
            { id: 'quadratic-equations', name: 'Quadratic Equations', mcqCount: 100 },
            { id: 'partial-fractions', name: 'Partial Fractions', mcqCount: 50 },
            { id: 'sequences-series', name: 'Sequences and Series', mcqCount: 110 },
            { id: 'permutation-combination', name: 'Permutation, Combination and Probability', mcqCount: 85 },
            { id: 'mathematical-induction', name: 'Mathematical Induction and Binomial Theorem', mcqCount: 70 },
        ]
    },
    english: {
        name: 'English',
        icon: BookOpen,
        color: 'from-red-500 to-rose-500',
        description: 'Language, literature, and communication skills.',
        chapters: [
            { id: 'grammar', name: 'Grammar Usage', mcqCount: 200 },
            { id: 'vocabulary', name: 'Vocabulary (Synonyms/Antonyms)', mcqCount: 300 },
            { id: 'reading-comprehension', name: 'Reading Comprehension', mcqCount: 50 },
            { id: 'sentence-completion', name: 'Sentence Completion', mcqCount: 100 },
            { id: 'analogies', name: 'Analogies', mcqCount: 80 },
        ]
    },
    'computer-science': {
        name: 'Computer Science',
        icon: Cpu,
        color: 'from-purple-500 to-fuchsia-500',
        description: 'Computation, information, and automation.',
        chapters: [
            { id: 'basics', name: 'Basics of Information Technology', mcqCount: 90 },
            { id: 'networks', name: 'Information Networks', mcqCount: 80 },
            { id: 'data-comm', name: 'Data Communications', mcqCount: 70 },
            { id: 'applications', name: 'Applications and Uses of Computers', mcqCount: 60 },
            { id: 'architecture', name: 'Computer Architecture', mcqCount: 100 },
            { id: 'security', name: 'Security, Copyright and Law', mcqCount: 50 },
            { id: 'windows', name: 'Windows Operating System', mcqCount: 40 },
        ]
    },
    urdu: {
        name: 'Urdu',
        icon: PenTool,
        color: 'from-purple-500 to-fuchsia-500',
        description: 'Urdu language and literature.',
        chapters: [
            { id: 'grammar', name: 'Urdu Grammar', mcqCount: 100 },
            { id: 'prose', name: 'Prose (Nasr)', mcqCount: 80 },
            { id: 'poetry', name: 'Poetry (Nazm/Ghazal)', mcqCount: 90 },
            { id: 'authors', name: 'Authors and Poets', mcqCount: 60 },
        ]
    },
    islamiat: {
        name: 'Islamiat',
        icon: Scale, // Placeholder
        color: 'from-teal-500 to-cyan-500',
        description: 'Islamic studies and history.',
        chapters: [
            { id: 'quran', name: 'Introduction to Quran', mcqCount: 50 },
            { id: 'hadith', name: 'Hadith and Sunnah', mcqCount: 60 },
            { id: 'life-of-prophet', name: 'Life of Prophet Muhammad (PBUH)', mcqCount: 100 },
            { id: 'caliphs', name: 'Rightly Guided Caliphs', mcqCount: 40 },
            { id: 'pillars', name: 'Pillars of Islam', mcqCount: 50 },
        ]
    },
    'general-knowledge': {
        name: 'General Knowledge',
        icon: Globe,
        color: 'from-blue-500 to-sky-500',
        description: 'World affairs and general awareness.',
        chapters: [
            { id: 'geography', name: 'World Geography', mcqCount: 100 },
            { id: 'history', name: 'World History', mcqCount: 80 },
            { id: 'science', name: 'Everyday Science', mcqCount: 90 },
            { id: 'sports', name: 'Sports', mcqCount: 50 },
            { id: 'current-affairs', name: 'Current Affairs', mcqCount: 120 },
        ]
    },
    'pakistan-studies': {
        name: 'Pakistan Studies',
        icon: Globe, // Placeholder
        color: 'from-green-500 to-emerald-500',
        description: 'History and culture of Pakistan.',
        chapters: [
            { id: 'ideology', name: 'Ideology of Pakistan', mcqCount: 60 },
            { id: 'movement', name: 'Pakistan Movement', mcqCount: 100 },
            { id: 'geography-pk', name: 'Land and Climate of Pakistan', mcqCount: 70 },
            { id: 'resources', name: 'Resources of Pakistan', mcqCount: 50 },
            { id: 'foreign-policy', name: 'Foreign Policy', mcqCount: 40 },
        ]
    },
    'pakistan-current-affairs': {
        name: 'Pakistan Current Affairs',
        icon: Globe,
        color: 'from-green-600 to-emerald-600',
        description: 'Latest events and developments within Pakistan.',
        chapters: [{ id: 'latest', name: 'Latest Current Affairs', mcqCount: 200 }]
    },
    'world-current-affairs': {
        name: 'World Current Affairs',
        icon: Globe,
        color: 'from-blue-600 to-sky-600',
        description: 'Latest global news and international events.',
        chapters: [{ id: 'global', name: 'Global Current Affairs', mcqCount: 250 }]
    },
    'everyday-science': {
        name: 'Everyday Science',
        icon: Zap,
        color: 'from-yellow-400 to-orange-400',
        description: 'Basic scientific concepts for everyday life and competitive exams.',
        chapters: [{ id: 'basics', name: 'General Science', mcqCount: 300 }]
    },
    'pedagogy': {
        name: 'Pedagogy',
        icon: BookOpen,
        color: 'from-indigo-500 to-purple-500',
        description: 'The method and practice of teaching.',
        chapters: [{ id: 'teaching-methods', name: 'Teaching Methods', mcqCount: 150 }]
    },
    'finance': {
        name: 'Finance',
        icon: Calculator,
        color: 'from-emerald-500 to-teal-500',
        description: 'Management of money and investments.',
        chapters: [{ id: 'basics', name: 'Financial Management', mcqCount: 120 }]
    },
    'hrm': {
        name: 'HRM',
        icon: Calculator,
        color: 'from-orange-500 to-red-500',
        description: 'Human Resource Management and organizational behavior.',
        chapters: [{ id: 'basics', name: 'HR Concepts', mcqCount: 100 }]
    },
    'marketing': {
        name: 'Marketing',
        icon: BookOpen,
        color: 'from-pink-500 to-rose-500',
        description: 'Promoting and selling products or services.',
        chapters: [{ id: 'basics', name: 'Marketing Strategy', mcqCount: 110 }]
    },
    'accounting': {
        name: 'Accounting',
        icon: Calculator,
        color: 'from-slate-600 to-slate-800',
        description: 'Recording and analyzing financial transactions.',
        chapters: [{ id: 'basics', name: 'Principles of Accounting', mcqCount: 140 }]
    },
    'auditing': {
        name: 'Auditing',
        icon: Calculator,
        color: 'from-cyan-600 to-blue-600',
        description: 'Examination of financial records and accounts.',
        chapters: [{ id: 'basics', name: 'Auditing Standards', mcqCount: 90 }]
    },
    'electrical-engineering': {
        name: 'Electrical Engineering',
        icon: Zap,
        color: 'from-blue-400 to-blue-600',
        description: 'Circuit analysis, power systems, and electronics.',
        chapters: [{ id: 'basics', name: 'Electrical Circuits', mcqCount: 180 }]
    },
    'civil-engineering': {
        name: 'Civil Engineering',
        icon: Globe,
        color: 'from-stone-500 to-stone-700',
        description: 'Infrastructure, construction, and materials.',
        chapters: [{ id: 'basics', name: 'Structural Engineering', mcqCount: 160 }]
    },
    'mechanical-engineering': {
        name: 'Mechanical Engineering',
        icon: Zap,
        color: 'from-red-600 to-orange-600',
        description: 'Machinery, thermodynamics, and manufacturing.',
        chapters: [{ id: 'basics', name: 'Thermodynamics', mcqCount: 170 }]
    },
    'chemical-engineering': {
        name: 'Chemical Engineering',
        icon: FlaskConical,
        color: 'from-teal-600 to-green-600',
        description: 'Chemical processes and plant design.',
        chapters: [{ id: 'basics', name: 'Chemical Processes', mcqCount: 130 }]
    },
    'software-engineering': {
        name: 'Software Engineering',
        icon: Cpu,
        color: 'from-indigo-600 to-violet-600',
        description: 'Software development life cycle and coding practices.',
        chapters: [{ id: 'basics', name: 'Software Design', mcqCount: 200 }]
    },
    'medical': {
        name: 'Medical',
        icon: FlaskConical,
        color: 'from-red-500 to-rose-600',
        description: 'General medical knowledge and healthcare.',
        chapters: [{ id: 'basics', name: 'General Medicine', mcqCount: 300 }]
    },
    'biochemistry': {
        name: 'Biochemistry',
        icon: FlaskConical,
        color: 'from-emerald-400 to-green-600',
        description: 'Chemical processes within and relating to living organisms.',
        chapters: [{ id: 'basics', name: 'Metabolism', mcqCount: 120 }]
    },
    'dental-materials': {
        name: 'Dental Materials',
        icon: FlaskConical,
        color: 'from-slate-400 to-slate-600',
        description: 'Study of substances used in dentistry.',
        chapters: [{ id: 'basics', name: 'Restorative Materials', mcqCount: 80 }]
    },
    'general-anatomy': {
        name: 'General Anatomy',
        icon: FlaskConical,
        color: 'from-orange-400 to-red-500',
        description: 'Study of human body structure.',
        chapters: [{ id: 'basics', name: 'Skeletal System', mcqCount: 110 }]
    },
    'microbiology': {
        name: 'Microbiology',
        icon: FlaskConical,
        color: 'from-green-400 to-green-700',
        description: 'Study of microscopic organisms.',
        chapters: [{ id: 'basics', name: 'Bacteriology', mcqCount: 130 }]
    },
    'oral-anatomy': {
        name: 'Oral Anatomy',
        icon: FlaskConical,
        color: 'from-blue-300 to-blue-500',
        description: 'Study of the structures of the mouth.',
        chapters: [{ id: 'basics', name: 'Teeth Structure', mcqCount: 90 }]
    },
    'oral-histology': {
        name: 'Oral Histology',
        icon: FlaskConical,
        color: 'from-purple-300 to-purple-500',
        description: 'Microscopic study of oral tissues.',
        chapters: [{ id: 'basics', name: 'Tissue Types', mcqCount: 70 }]
    },
    'oral-pathology': {
        name: 'Oral Pathology',
        icon: FlaskConical,
        color: 'from-red-300 to-red-500',
        description: 'Diseases affecting the oral cavity.',
        chapters: [{ id: 'basics', name: 'Oral Lesions', mcqCount: 100 }]
    },
    'physiology': {
        name: 'Physiology',
        icon: FlaskConical,
        color: 'from-pink-400 to-pink-600',
        description: 'Functions and mechanisms in living systems.',
        chapters: [{ id: 'basics', name: 'Human Physiology', mcqCount: 150 }]
    },
    'pathology': {
        name: 'Pathology',
        icon: FlaskConical,
        color: 'from-red-700 to-red-900',
        description: 'Study of causes and effects of diseases.',
        chapters: [{ id: 'basics', name: 'General Pathology', mcqCount: 140 }]
    },
    'pharmacology': {
        name: 'Pharmacology',
        icon: FlaskConical,
        color: 'from-indigo-400 to-indigo-600',
        description: 'Study of drugs and their actions.',
        chapters: [{ id: 'basics', name: 'Drug Action', mcqCount: 110 }]
    },
    'psychology': {
        name: 'Psychology',
        icon: BookOpen,
        color: 'from-violet-500 to-purple-700',
        description: 'Study of the mind and behavior.',
        chapters: [{ id: 'basics', name: 'Behaviorism', mcqCount: 120 }]
    },
    'agriculture': {
        name: 'Agriculture',
        icon: Globe,
        color: 'from-green-600 to-green-800',
        description: 'Science and practice of farming.',
        chapters: [{ id: 'basics', name: 'Crop Production', mcqCount: 130 }]
    },
    'forestry': {
        name: 'Forestry',
        icon: Globe,
        color: 'from-emerald-700 to-emerald-900',
        description: 'Management and conservation of forests.',
        chapters: [{ id: 'basics', name: 'Silviculture', mcqCount: 90 }]
    },
    'economics': {
        name: 'Economics',
        icon: Calculator,
        color: 'from-sky-700 to-sky-900',
        description: 'Production, distribution, and consumption of goods.',
        chapters: [{ id: 'basics', name: 'Microeconomics', mcqCount: 140 }]
    },
    'sociology': {
        name: 'Sociology',
        icon: Globe,
        color: 'from-amber-600 to-amber-800',
        description: 'Study of society and social behavior.',
        chapters: [{ id: 'basics', name: 'Social Structures', mcqCount: 110 }]
    },
    'political-science': {
        name: 'Political Science',
        icon: Globe,
        color: 'from-blue-800 to-indigo-900',
        description: 'Theory and practice of politics.',
        chapters: [{ id: 'basics', name: 'Political Systems', mcqCount: 120 }]
    },
    'statistics': {
        name: 'Statistics',
        icon: Calculator,
        color: 'from-slate-500 to-slate-700',
        description: 'Collection, analysis, and interpretation of data.',
        chapters: [{ id: 'basics', name: 'Probability', mcqCount: 130 }]
    },
    'english-literature': {
        name: 'English Literature',
        icon: BookOpen,
        color: 'from-rose-500 to-rose-700',
        description: 'Study of written works in the English language.',
        chapters: [{ id: 'basics', name: 'Poetry and Prose', mcqCount: 100 }]
    },
    'law': {
        name: 'Judiciary and Law',
        icon: Scale,
        color: 'from-stone-600 to-stone-800',
        description: 'Legal principles and judicial systems.',
        chapters: [{ id: 'basics', name: 'Constitutional Law', mcqCount: 150 }]
    },
    'international-relations': {
        name: 'International Relations',
        icon: Globe,
        color: 'from-blue-600 to-indigo-700',
        description: 'Relationships between nations and global politics.',
        chapters: [{ id: 'basics', name: 'Global Politics', mcqCount: 110 }]
    },
    'physical-education': {
        name: 'Physical Education',
        icon: Zap,
        color: 'from-orange-500 to-red-600',
        description: 'Physical fitness and sports science.',
        chapters: [{ id: 'basics', name: 'Health and Fitness', mcqCount: 100 }]
    },
    'election-officer': {
        name: 'Election Officer',
        icon: Globe,
        color: 'from-blue-500 to-indigo-600',
        description: 'Preparation for Election Officer exams.',
        chapters: [{ id: 'basics', name: 'Election Process', mcqCount: 200 }]
    }
};
