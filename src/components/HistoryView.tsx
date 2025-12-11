import { useEffect, useState } from "react";
import { useWorkoutStore, HistoryRecord } from "@/store/workoutStore";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CalendarDays, Plus, Minus, CheckCircle2 } from "lucide-react";
import Calendar from 'react-calendar';
import { format } from 'date-fns';
import '@/components/calendar.css'; // 커스텀 CSS 임포트

export function HistoryView() {
    const { getHistory, updateHistoryCount, todayCount } = useWorkoutStore();
    const [history, setHistory] = useState<HistoryRecord>({});
    const [isOpen, setIsOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date()); // 선택된 날짜 상태

    const refreshHistory = () => {
        getHistory().then(setHistory);
    };

    useEffect(() => {
        if (isOpen) {
            refreshHistory();
            setSelectedDate(new Date()); // 열릴 때 오늘 날짜로 초기화
        }
    }, [isOpen, todayCount]);

    const handleUpdate = async (dateStr: string, delta: number) => {
        await updateHistoryCount(dateStr, delta);
        refreshHistory();
    };

    // 선택된 날짜 문자열 변환 (YYYY-MM-DD)
    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    // 선택된 날짜의 기록 횟수
    const selectedCount = history[selectedDateStr] || 0;

    // 달력 타일 커스텀 렌더링 (운동한 날에 표시하기)
    const tileContent = ({ date, view }: { date: Date; view: string }) => {
        if (view === 'month') {
            const dateStr = format(date, 'yyyy-MM-dd');
            const count = history[dateStr];
            if (count > 0) {
                return (
                    <div className="flex items-center justify-center mt-1">
                        {/* 운동 횟수에 따라 다른 색상/크기 표시 가능 (여기선 심플하게 초록 점) */}
                        <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm"></div>
                        {/* 숫자로 보고 싶으면 아래 주석 해제 */}
                        {/* <span className="text-[10px] font-bold text-emerald-600">{count}</span> */}
                    </div>
                );
            }
        }
        return null;
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 relative">
                    <CalendarDays className="h-6 w-6" />
                    {/* 오늘 운동했으면 아이콘에 초록불 표시 */}
                    {todayCount > 0 && (
                        <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                    )}
                </Button>
            </DialogTrigger>
            {/* 너비를 좀 더 넓게 설정 (max-w-md) */}
            <DialogContent className="max-w-md p-0 overflow-hidden bg-white border-0 backdrop-blur-xl">
                <DialogHeader className="p-6 pb-2 bg-white">
                    <DialogTitle>운동 캘린더</DialogTitle>
                </DialogHeader>

                <div className="p-4">
                    {/* 달력 컴포넌트 */}
                    <Calendar
                        onChange={(value) => setSelectedDate(value as Date)}
                        value={selectedDate}
                        tileContent={tileContent} // 커스텀 타일 내용
                        formatDay={(_, date) => format(date, 'd')} // 날짜 숫자만 표시 (일 떼고)
                        next2Label={null} // 년도 이동 버튼 숨김
                        prev2Label={null}
                        className="shadow-none border-none bg-transparent" // 기본 스타일 제거용
                    />
                </div>

                {/* 하단 선택된 날짜 상세 정보 영역 */}
                <div className="p-6 bg-white border-t flex items-center justify-between">
                    <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-500">
              {format(selectedDate, 'yyyy년 MM월 dd일')}
            </span>
                        <div className="flex items-center gap-2 mt-1">
                            {selectedCount > 0 ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            ) : (
                                <span className="h-5 w-5 block rounded-full border-2 border-slate-200 border-dashed"></span>
                            )}
                            <span className={`text-xl font-bold ${selectedCount > 0 ? 'text-slate-900' : 'text-slate-400'}`}>
                {selectedCount} 세트 완료
              </span>
                        </div>
                    </div>

                    {/* 조절 컨트롤러 */}
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border shadow-inner">
                        <Button
                            variant="ghost" size="icon" className="h-10 w-10 bg-white shadow-sm text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg"
                            onClick={() => handleUpdate(selectedDateStr, -1)}
                            disabled={selectedCount <= 0}
                        >
                            <Minus className="h-5 w-5" />
                        </Button>
                        <Button
                            variant="ghost" size="icon" className="h-10 w-10 bg-white shadow-sm text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                            onClick={() => handleUpdate(selectedDateStr, 1)}
                        >
                            <Plus className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}