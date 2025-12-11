import { useState } from "react";
import { useWorkoutStore, RoutineStep } from "@/store/workoutStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, Settings, GripVertical } from "lucide-react";

export function RoutineSettings() {
    const { routine, setRoutine, resetTimer } = useWorkoutStore();
    const [localRoutine, setLocalRoutine] = useState<RoutineStep[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const handleOpenChange = (open: boolean) => {
        if (open) {
            // 깊은 복사로 안전하게 가져오기
            setLocalRoutine(JSON.parse(JSON.stringify(routine)));
        }
        setIsOpen(open);
    };

    const handleSave = () => {
        setRoutine(localRoutine);
        resetTimer();
        setIsOpen(false);
    };

    const handleDelete = (index: number) => {
        const newRoutine = localRoutine.filter((_, i) => i !== index);
        setLocalRoutine(newRoutine);
    };

    const handleAdd = () => {
        setLocalRoutine([
            ...localRoutine,
            { id: Date.now().toString(), title: "새 운동", duration: 30, type: "work" }
        ]);
    };

    const handleChange = (index: number, field: keyof RoutineStep, value: any) => {
        const newRoutine = [...localRoutine];
        // @ts-ignore
        newRoutine[index][field] = value;
        setLocalRoutine(newRoutine);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900">
                    <Settings className="h-6 w-6" />
                </Button>
            </DialogTrigger>

            {/* 모바일 꽉 찬 화면 대응을 위해 max-w 설정 조정 */}
            <DialogContent className="w-[95vw] max-w-lg max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden rounded-xl">

                {/* 헤더 */}
                <DialogHeader className="p-6 pb-2 shrink-0">
                    <DialogTitle className="text-xl">루틴 편집</DialogTitle>
                    <DialogDescription>
                        운동 순서와 시간을 자유롭게 설정하세요.
                    </DialogDescription>
                </DialogHeader>

                {/* 스크롤 가능한 메인 영역 */}
                <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-4">
                    {localRoutine.map((step, index) => (
                        <div
                            key={step.id || index}
                            className="group flex flex-col sm:flex-row gap-3 p-4 border rounded-xl bg-slate-50/50 hover:bg-slate-100 transition-colors relative"
                        >
                            {/* 왼쪽: 순서 번호 (데스크탑 용) */}
                            <div className="hidden sm:flex items-center justify-center text-slate-300 mr-1">
                                <GripVertical className="w-4 h-4" />
                            </div>

                            {/* 1. 운동 이름 입력 (모바일: 전체 너비 / 데스크탑: 남는 공간 차지) */}
                            <div className="flex-1 grid gap-1.5">
                                <Label className="text-xs text-slate-500 font-semibold">단계 이름</Label>
                                <Input
                                    value={step.title}
                                    onChange={(e) => handleChange(index, 'title', e.target.value)}
                                    className="bg-white"
                                    placeholder="예: 플랭크"
                                />
                            </div>

                            {/* 2. 하단 컨트롤 그룹 (모바일: 한 줄로 배치 / 데스크탑: 이름 옆에 배치) */}
                            <div className="flex gap-2 items-end justify-between sm:justify-start">

                                {/* 시간 설정 */}
                                <div className="grid gap-1.5 w-[30%] sm:w-20">
                                    <Label className="text-xs text-slate-500 font-semibold">시간(초)</Label>
                                    <Input
                                        type="number"
                                        value={step.duration}
                                        onChange={(e) => handleChange(index, 'duration', Number(e.target.value))}
                                        className="bg-white text-center"
                                        min={1}
                                    />
                                </div>

                                {/* 타입 설정 */}
                                <div className="grid gap-1.5 w-[40%] sm:w-24">
                                    <Label className="text-xs text-slate-500 font-semibold">타입</Label>
                                    <Select
                                        value={step.type}
                                        onValueChange={(val) => handleChange(index, 'type', val)}
                                    >
                                        <SelectTrigger className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="work">🔥 운동</SelectItem>
                                            <SelectItem value="rest">🌿 휴식</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* 삭제 버튼 */}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0 mb-[2px]"
                                    onClick={() => handleDelete(index)}
                                >
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    ))}

                    {/* 추가 버튼 */}
                    <Button
                        variant="outline"
                        className="w-full h-12 border-dashed border-2 text-slate-500 hover:text-slate-800 hover:border-slate-400 hover:bg-slate-50"
                        onClick={handleAdd}
                    >
                        <Plus className="mr-2 h-5 w-5" /> 새로운 단계 추가
                    </Button>
                </div>

                {/* 푸터 (고정) */}
                <DialogFooter className="p-6 pt-4 border-t bg-white shrink-0 gap-2 sm:gap-0">
                    <Button variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto h-12 sm:h-10">
                        취소
                    </Button>
                    <Button onClick={handleSave} className="w-full sm:w-auto h-12 sm:h-10 bg-slate-900 text-white">
                        저장하기
                    </Button>
                </DialogFooter>

            </DialogContent>
        </Dialog>
    );
}