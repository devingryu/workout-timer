import { useEffect } from "react";
import { useWorkoutStore } from "@/store/workoutStore";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RoutineSettings } from "@/components/RoutineSettings";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import {HistoryView} from "@/components/HistoryView.tsx"; // 아이콘 사용

function App() {
    const {
        routine,
        currentStepIndex,
        timeLeft,
        isRunning,
        isCompleted,
        startTimer,
        pauseTimer,
        resetTimer,
        tick,
        loadSettings,
        nextStep,
        todayCount
    } = useWorkoutStore();

    const currentStep = routine[currentStepIndex] || routine[0];
    const progressValue = ((currentStepIndex) / routine.length) * 100;

    // 상태에 따른 테마 색상 결정
    const isRest = currentStep.type === 'rest';
    const bgColor = isRest ? "bg-emerald-50" : "bg-white";
    const textColor = isRest ? "text-emerald-600" : "text-slate-900";
    const timerColor = isRest ? "text-emerald-500" : "text-slate-900";
    const buttonMainColor = isRest ? "bg-emerald-600 hover:bg-emerald-700" : "bg-slate-900 hover:bg-slate-800";

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    useEffect(() => {
        let interval: number;
        if (isRunning && !isCompleted) {
            interval = setInterval(() => {
                tick();
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning, isCompleted, tick]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={`flex flex-col h-screen w-full transition-colors duration-500 ease-in-out ${bgColor}`}>

            {/* 1. 상단 헤더 (단계 표시 + 설정 버튼) */}
            <header className="flex justify-between items-center p-6 pt-8">
                <div className="flex flex-col">
                    {/* 단계 표시 */}
                    <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                        {isCompleted ? "Finish" : `Step ${currentStepIndex + 1} / ${routine.length}`}
                    </div>
                    {/* 오늘 몇 세트 했는지 작게 표시 (동기부여용) */}
                    {/* todayCount는 store에서 가져와야 함 -> const { ..., todayCount } = useWorkoutStore(); 추가 필요 */}
                    <div className="text-xs text-slate-400 mt-1">
                        오늘 완료: {todayCount} 세트
                    </div>
                </div>

                <div className="flex gap-1 relative z-10">
                    {/* 기록 버튼 */}
                    <HistoryView />
                    {/* 설정 버튼 */}
                    <RoutineSettings />
                </div>
            </header>

            {/* 2. 메인 컨텐츠 (운동 이름 + 타이머) */}
            <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
                {isCompleted ? (
                    <div className="animate-bounce">
                        <h1 className="text-4xl font-bold text-slate-800 mb-2">운동 완료!</h1>
                        <p className="text-slate-500">오늘도 고생하셨어요 💪</p>
                    </div>
                ) : (
                    <>
                        {/* 운동 이름 */}
                        <h2 className={`text-4xl font-bold mb-8 break-keep ${textColor}`}>
                            {currentStep.title}
                        </h2>

                        {/* 타이머 (화면 꽉 차게) */}
                        <div className={`text-[25vw] leading-none font-bold tabular-nums tracking-tighter transition-colors duration-300 ${timerColor}`}>
                            {formatTime(timeLeft)}
                        </div>

                        {/* 상태 메시지 */}
                        <div className={`mt-8 text-xl font-medium px-4 py-2 rounded-full ${isRest ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                            {currentStep.type === 'work' ? "🔥 집중하세요!" : "🌿 휴식 시간"}
                        </div>
                    </>
                )}
            </main>

            {/* 3. 하단 컨트롤 영역 (엄지손가락 존) */}
            <footer className="p-6 pb-10 space-y-6">
                {/* 프로그레스 바 */}
                <Progress value={isCompleted ? 100 : progressValue} className="h-2 w-full bg-slate-200" />

                {/* 버튼 그룹 */}
                <div className="grid grid-cols-4 gap-4 h-20">
                    {/* 리셋 버튼 (작게) */}
                    <Button
                        onClick={resetTimer}
                        variant="outline"
                        className="h-full col-span-1 rounded-2xl border-2 hover:bg-slate-100"
                    >
                        <RotateCcw className="w-6 h-6 text-slate-400" />
                    </Button>

                    {/* 메인 액션 버튼 (크게) */}
                    {!isRunning || isCompleted ? (
                        <Button
                            onClick={isCompleted ? resetTimer : startTimer}
                            className={`h-full col-span-3 text-xl font-bold rounded-2xl shadow-lg transition-all active:scale-95 ${buttonMainColor}`}
                        >
                            {isCompleted ? "처음으로" : (timeLeft === currentStep.duration && currentStepIndex === 0 ? <><Play className="mr-2 fill-current" /> 시작</> : <><Play className="mr-2 fill-current" /> 계속</>)}
                        </Button>
                    ) : (
                        <Button
                            onClick={pauseTimer}
                            className="h-full col-span-2 text-xl font-bold bg-white text-slate-900 border-2 border-slate-200 hover:bg-slate-50 rounded-2xl col-start-2 shadow-sm"
                        >
                            <Pause className="mr-2 fill-current" /> 일시정지
                        </Button>
                    )}

                    {/* 스킵 버튼 (운동 중에만 표시 or 항상 표시) */}
                    {isRunning && (
                        <Button
                            onClick={nextStep}
                            variant="ghost"
                            className="h-full col-span-1 rounded-2xl text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                        >
                            <SkipForward className="w-8 h-8" />
                        </Button>
                    )}
                </div>
            </footer>
        </div>
    );
}

export default App;