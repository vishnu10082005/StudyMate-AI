import { ArrowRight, BookOpen, CheckSquare, Network, Sparkles } from "lucide-react";
import { motion, stagger, type Variants } from "motion/react";
import { useRouter } from "next/navigation";
import { FlipWords } from "@/components/ui/flip-words";
import { SpotlightButton } from "@/components/ui/spotlight-button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { HeroProductPreview } from "./HeroProductPreview";

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;

const heroContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: stagger(0.07, { startDelay: 0.04 }),
        },
    },
};

const reducedHeroContainerVariants: Variants = {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
};

const heroItemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.28,
            ease: easeOutSmooth,
        },
    },
};

const reducedHeroItemVariants: Variants = {
    hidden: { opacity: 1, y: 0 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0 },
    },
};

export default function AIHeroSection() {
    const words = ["smarter.", "clearer.", "faster.", "calmly."];
    const router = useRouter();
    const shouldReduceMotion = usePrefersReducedMotion();
    const containerVariants = shouldReduceMotion ? reducedHeroContainerVariants : heroContainerVariants;
    const itemVariants = shouldReduceMotion ? reducedHeroItemVariants : heroItemVariants;

    return (
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <motion.div
                    className="lg:col-span-6 text-left"
                    variants={containerVariants}
                    initial={shouldReduceMotion ? false : "hidden"}
                    animate="visible"
                >
                    <motion.div variants={itemVariants} className="mb-5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-brand-indigo-border bg-brand-indigo-subtle px-3.5 py-1 text-xs font-semibold tracking-wide text-brand-indigo-text">
                            <Sparkles className="h-3.5 w-3.5" />
                            AI Study Workspace
                        </span>
                    </motion.div>

                    <motion.h1
                        variants={itemVariants}
                        className="text-3xl sm:text-4xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.08] text-foreground mb-5"
                    >
                        Master your coursework{" "}
                        <FlipWords
                            words={words}
                            duration={2400}
                            className="text-3xl sm:text-4xl lg:text-[3.25rem] font-bold"
                        />
                    </motion.h1>

                    <motion.p
                        variants={itemVariants}
                        className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-xl"
                    >
                        Your focused workspace for summarizing dense notes, mapping complex concepts, and organizing daily study tasks—without the clutter.
                    </motion.p>

                    <motion.div
                        variants={itemVariants}
                        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                    >
                        <SpotlightButton
                            type="button"
                            size="lg"
                            onClick={() => router.push("/todos")}
                            className="h-11 px-6 text-sm font-semibold"
                        >
                            Lets Study
                            <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </SpotlightButton>

                        <SpotlightButton
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={() => router.push("/producttour")}
                            className="h-11 px-6 text-sm font-semibold"
                        >
                            Take Product Tour
                        </SpotlightButton>
                    </motion.div>

                    <motion.div
                        variants={itemVariants}
                        className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6 text-xs font-medium text-muted-foreground"
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <BookOpen className="h-3.5 w-3.5 text-brand-teal-text" />
                            Smart Summaries
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Network className="h-3.5 w-3.5 text-brand-teal-text" />
                            Visual Mind Maps
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <CheckSquare className="h-3.5 w-3.5 text-brand-teal-text" />
                            Daily Study Todos
                        </span>
                    </motion.div>
                </motion.div>

                <motion.div
                    className="lg:col-span-6"
                    variants={itemVariants}
                    initial={shouldReduceMotion ? false : "hidden"}
                    animate="visible"
                >
                    <HeroProductPreview />
                </motion.div>
            </div>
        </div>
    );
}
