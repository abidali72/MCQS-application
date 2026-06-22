import { Clock, Trophy, Users } from 'lucide-react';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';

interface QuizCardProps {
    title: string;
    description: string;
    thumbnailUrl: string;
    author: {
        name: string;
        avatarUrl: string;
    };
    stats: {
        questions: number;
        timeMinutes: number;
        plays: number;
    };
    difficulty: 'Easy' | 'Medium' | 'Hard';
    category: string;
    onStartQuiz: () => void;
}

export function QuizCard({
    title,
    description,
    thumbnailUrl,
    author,
    stats,
    difficulty,
    category,
    onStartQuiz,
}: QuizCardProps) {
    const difficultyColors = {
        Easy: 'success',
        Medium: 'warning',
        Hard: 'danger',
    } as const;

    return (
        <Card hoverEffect className="flex flex-col h-full overflow-hidden group cursor-pointer">
            {/* Thumbnail Section */}
            <div className="relative h-48 w-full overflow-hidden">
                <img
                    src={thumbnailUrl}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-60" />

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                    <Badge variant="secondary" className="backdrop-blur-md bg-white/90 shadow-sm">
                        {category}
                    </Badge>
                </div>

                {/* Difficulty Badge */}
                <div className="absolute top-4 right-4">
                    <Badge variant={difficultyColors[difficulty]} className="shadow-sm">
                        {difficulty}
                    </Badge>
                </div>
            </div>

            {/* Content Section */}
            <div className="flex-1 p-5 flex flex-col">
                <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
                    {title}
                </h3>
                <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-1">
                    {description}
                </p>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-slate-50">
                        <Trophy className="h-4 w-4 text-primary-500 mb-1" />
                        <span className="text-xs font-medium text-slate-700">{stats.questions} Qs</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-slate-50">
                        <Clock className="h-4 w-4 text-secondary-500 mb-1" />
                        <span className="text-xs font-medium text-slate-700">{stats.timeMinutes}m</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-slate-50">
                        <Users className="h-4 w-4 text-blue-500 mb-1" />
                        <span className="text-xs font-medium text-slate-700">{stats.plays}</span>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                    <div className="flex items-center space-x-2">
                        <img
                            src={author.avatarUrl}
                            alt={author.name}
                            className="h-8 w-8 rounded-full border-2 border-white shadow-sm object-cover"
                        />
                        <span className="text-xs font-medium text-slate-600">{author.name}</span>
                    </div>
                    <Button size="sm" variant="primary" className="rounded-lg" onClick={(e) => {
                        e.stopPropagation();
                        onStartQuiz();
                    }}>
                        Start Quiz
                    </Button>
                </div>
            </div>
        </Card>
    );
}
