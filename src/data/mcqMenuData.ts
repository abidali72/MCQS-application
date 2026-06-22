import {
    BookOpen, Calculator, Globe, Flag, Landmark, Cpu, FlaskConical, Beaker,
    Stethoscope, Users, Briefcase, BarChart3, Scale, Search, PenTool,
    MessageSquare, AlertCircle, FileText, Zap, Brain, Leaf, TrendingUp, Users2, Gavel,
    ShieldCheck, GraduationCap, FileInput, HelpCircle, Layout
} from 'lucide-react';

export interface MenuItem {
    name: string;
    path: string;
    icon?: any;
}

export interface MenuSection {
    title: string;
    items: MenuItem[];
}

export const mcqMenuData: MenuSection[] = [
    {
        title: "MAIN MCQS MENU",
        items: [
            { name: "English Mcqs", path: "/subject/english", icon: BookOpen },
            { name: "Maths Mcqs", path: "/subject/mathematics", icon: Calculator },
            { name: "General Knowledge MCQs", path: "/subject/general-knowledge", icon: Globe },
            { name: "Pakistan Current Affairs MCQs", path: "/subject/pakistan-current-affairs", icon: Flag },
            { name: "World Current Affairs MCQs", path: "/subject/world-current-affairs", icon: Globe },
            { name: "Pak Study Mcqs", path: "/subject/pakistan-studies", icon: Landmark },
            { name: "Islamic Studies Mcqs", path: "/subject/islamiat", icon: Scale },
            { name: "Computer Mcqs", path: "/subject/computer-science", icon: Cpu },
            { name: "Everyday Science Mcqs", path: "/subject/everyday-science", icon: Zap },
            { name: "Physics Mcqs", path: "/subject/physics", icon: FlaskConical },
            { name: "Chemistry Mcqs", path: "/subject/chemistry", icon: Beaker },
            { name: "Biology Mcqs", path: "/subject/biology", icon: Leaf },
            { name: "Pedagogy Mcqs", path: "/subject/pedagogy", icon: GraduationCap },
            { name: "URDU Mcqs", path: "/subject/urdu", icon: PenTool },
        ]
    },
    {
        title: "Management Sciences",
        items: [
            { name: "Finance Mcqs", path: "/subject/finance", icon: TrendingUp },
            { name: "HRM Mcqs", path: "/subject/hrm", icon: Users2 },
            { name: "Marketing Mcqs", path: "/subject/marketing", icon: Briefcase },
            { name: "Accounting Mcqs", path: "/subject/accounting", icon: Calculator },
            { name: "Auditing Mcqs", path: "/subject/auditing", icon: ShieldCheck },
        ]
    },
    {
        title: "Engineering Mcqs",
        items: [
            { name: "Electrical Engineering Mcqs", path: "/subject/electrical-engineering", icon: Zap },
            { name: "Civil Engineering Mcqs", path: "/subject/civil-engineering", icon: Landmark },
            { name: "Mechanical Engineering Mcqs", path: "/subject/mechanical-engineering", icon: Layout },
            { name: "Chemical Engineering Mcqs", path: "/subject/chemical-engineering", icon: Beaker },
            { name: "Software Engineering Mcqs", path: "/subject/software-engineering", icon: Cpu },
        ]
    },
    {
        title: "Medical Subjects",
        items: [
            { name: "Medical Mcqs", path: "/subject/medical", icon: Stethoscope },
            { name: "Biochemistry", path: "/subject/biochemistry", icon: Beaker },
            { name: "Dental Materials", path: "/subject/dental-materials", icon: Activity },
            { name: "General Anatomy Mcqs", path: "/subject/general-anatomy", icon: Brain },
            { name: "Microbiology", path: "/subject/microbiology", icon: Beaker },
            { name: "Oral Anatomy", path: "/subject/oral-anatomy", icon: Brain },
            { name: "Oral Histology", path: "/subject/oral-histology", icon: Search },
            { name: "Oral Pathology and Medicine", path: "/subject/oral-pathology", icon: AlertCircle },
            { name: "Physiology Mcqs", path: "/subject/physiology", icon: Activity },
            { name: "Pathology", path: "/subject/pathology", icon: Search },
            { name: "Pharmacology", path: "/subject/pharmacology", icon: FlaskConical },
        ]
    },
    {
        title: "Other Subjects",
        items: [
            { name: "Psychology Mcqs", path: "/subject/psychology", icon: Brain },
            { name: "Agriculture Mcqs", path: "/subject/agriculture", icon: Leaf },
            { name: "Forestry Mcqs", path: "/subject/forestry", icon: Leaf },
            { name: "Economics Mcqs", path: "/subject/economics", icon: TrendingUp },
            { name: "Sociology Mcqs", path: "/subject/sociology", icon: Users },
            { name: "Political Science Mcqs", path: "/subject/political-science", icon: Landmark },
            { name: "Statistics Mcqs", path: "/subject/statistics", icon: BarChart3 },
            { name: "English Literature Mcqs", path: "/subject/english-literature", icon: BookOpen },
            { name: "Judiciary And Law Mcqs", path: "/subject/law", icon: Gavel },
            { name: "International Relations Mcqs", path: "/subject/international-relations", icon: Globe },
            { name: "Physical Education Mcqs", path: "/subject/physical-education", icon: Activity },
        ]
    },
    {
        title: "SUBMIT MCQS SECTION",
        items: [
            { name: "Submit Mcqs", path: "/submit-mcqs", icon: FileInput },
        ]
    },
    {
        title: "QUIZ SECTION",
        items: [
            { name: "Islamic Studies MCQS Quiz", path: "/user/quizzes?category=Islamiat", icon: HelpCircle },
            { name: "General Knowledge Quiz", path: "/user/quizzes?category=General%20Knowledge", icon: HelpCircle },
            { name: "Pakistan Studies Quiz", path: "/user/quizzes?category=Pakistan%20Studies", icon: HelpCircle },
            { name: "Everyday Science Quiz", path: "/user/quizzes?category=Everyday%20Science", icon: HelpCircle },
            { name: "Computer Online Quiz", path: "/user/quizzes?category=Computer%20Science", icon: HelpCircle },
        ]
    },
    {
        title: "SPECIAL CATEGORY",
        items: [
            { name: "Election Officer Mcqs", path: "/subject/election-officer", icon: UserCheck },
        ]
    }
];

// Re-using some icons that might not be imported yet or naming them appropriately
import { Activity, UserCheck } from 'lucide-react';
