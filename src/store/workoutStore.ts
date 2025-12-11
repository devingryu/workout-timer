import { create } from 'zustand';
import { load } from '@tauri-apps/plugin-store';

// 스토어 로드 헬퍼 함수 (파일 분리)
const getStore = async (filename: string) => {
    return await load(filename, { autoSave: false, defaults: {} });
};

export type StepType = 'work' | 'rest';

export interface RoutineStep {
    id: string;
    title: string;
    duration: number;
    type: StepType;
}

// 기록 데이터 타입 (날짜: 횟수)
export type HistoryRecord = Record<string, number>;

interface WorkoutState {
    routine: RoutineStep[];
    currentStepIndex: number;
    timeLeft: number;
    isRunning: boolean;
    isCompleted: boolean;

    // ▼ 추가된 상태: 오늘 완료한 세트 수
    todayCount: number;

    setRoutine: (routine: RoutineStep[]) => Promise<void>;
    startTimer: () => void;
    pauseTimer: () => void;
    resetTimer: () => void;
    tick: () => void;
    nextStep: () => void;
    loadSettings: () => Promise<void>;

    // ▼ 추가된 액션: 운동 기록 관련
    logWorkoutCompletion: () => Promise<void>;
    getHistory: () => Promise<HistoryRecord>;
    updateHistoryCount: (date: string, delta: number) => Promise<void>;
}

const INITIAL_ROUTINE: RoutineStep[] = [
    { id: '1', title: '플랭크', duration: 10, type: 'work' },
    { id: '2', title: '휴식', duration: 5, type: 'rest' },
];

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
    routine: INITIAL_ROUTINE,
    currentStepIndex: 0,
    timeLeft: INITIAL_ROUTINE[0].duration,
    isRunning: false,
    isCompleted: false,
    todayCount: 0,

    setRoutine: async (routine) => {
        set({ routine });
        try {
            const db = await getStore('workout_settings.json');
            await db.set('routine', routine);
            await db.save();
        } catch (err) {
            console.error('설정 저장 실패:', err);
        }
    },

    startTimer: () => set({ isRunning: true }),
    pauseTimer: () => set({ isRunning: false }),

    resetTimer: () => {
        const { routine } = get();
        set({
            currentStepIndex: 0,
            timeLeft: routine[0].duration,
            isRunning: false,
            isCompleted: false,
        });
    },

    tick: () => {
        const { timeLeft, currentStepIndex, routine, isCompleted, logWorkoutCompletion } = get();
        if (isCompleted) return;

        if (timeLeft > 0) {
            set({ timeLeft: timeLeft - 1 });
        } else {
            if (currentStepIndex < routine.length - 1) {
                set({
                    currentStepIndex: currentStepIndex + 1,
                    timeLeft: routine[currentStepIndex + 1].duration,
                });
            } else {
                // 타이머로 자연스럽게 완료된 경우
                set({ isCompleted: true, isRunning: false });
                logWorkoutCompletion(); // 기록 저장!
            }
        }
    },

    nextStep: () => {
        const { currentStepIndex, routine, logWorkoutCompletion } = get();
        if (currentStepIndex < routine.length - 1) {
            set({
                currentStepIndex: currentStepIndex + 1,
                timeLeft: routine[currentStepIndex + 1].duration,
            });
        } else {
            // 스킵 버튼 등으로 강제 완료된 경우
            set({ isCompleted: true, isRunning: false });
            logWorkoutCompletion(); // 기록 저장!
        }
    },

    loadSettings: async () => {
        try {
            const db = await getStore('workout_settings.json');
            const savedRoutine = await db.get<RoutineStep[]>('routine');

            // 설정 불러오면서, 오늘 몇 번 했는지도 같이 확인해서 UI에 갱신
            const historyDb = await getStore('workout_history.json');
            const todayKey = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
            const history = (await historyDb.get<HistoryRecord>('history')) || {};

            if (savedRoutine) {
                set({
                    routine: savedRoutine,
                    timeLeft: savedRoutine[0]?.duration || 0,
                    todayCount: history[todayKey] || 0
                });
            } else {
                set({ todayCount: history[todayKey] || 0 });
            }
        } catch (err) {
            console.error('불러오기 실패:', err);
        }
    },

    // ▼ [핵심] 운동 완료 기록 함수
    logWorkoutCompletion: async () => {
        try {
            const todayKey = new Date().toISOString().split('T')[0]; // "2024-05-20"
            const db = await getStore('workout_history.json');

            // 기존 기록 가져오기 (없으면 빈 객체)
            const history = (await db.get<HistoryRecord>('history')) || {};

            // 오늘 기록 +1 (없으면 0에서 시작)
            const currentCount = history[todayKey] || 0;
            const newCount = currentCount + 1;

            history[todayKey] = newCount;

            // 저장 및 상태 업데이트
            await db.set('history', history);
            await db.save();
            set({ todayCount: newCount });

            console.log(`기록 저장 완료: ${todayKey} = ${newCount}회`);
        } catch (err) {
            console.error('기록 저장 실패:', err);
        }
    },

    // 기록 전체 가져오기 (UI 표시용)
    getHistory: async () => {
        try {
            const db = await getStore('workout_history.json');
            return (await db.get<HistoryRecord>('history')) || {};
        } catch {
            return {};
        }
    },

    updateHistoryCount: async (date: string, delta: number) => {
        try {
            const db = await getStore('workout_history.json');
            const history = (await db.get<HistoryRecord>('history')) || {};

            const currentVal = history[date] || 0;
            // 0보다 작아지지 않게 방지 (Math.max)
            const newVal = Math.max(0, currentVal + delta);

            history[date] = newVal; // 값 수정

            // 만약 0이 되면 기록에서 아예 삭제할지, 0으로 남길지 선택 (여기선 0으로 유지)
            // if (newVal === 0) delete history[date];

            await db.set('history', history);
            await db.save();

            // 만약 수정하는 날짜가 '오늘'이라면 메인 화면 카운트(todayCount)도 갱신
            const todayKey = new Date().toISOString().split('T')[0];
            if (date === todayKey) {
                set({ todayCount: newVal });
            }

            console.log(`${date} 기록 수정 완료: ${newVal}`);
        } catch (err) {
            console.error('기록 수정 실패:', err);
        }
    },
}));