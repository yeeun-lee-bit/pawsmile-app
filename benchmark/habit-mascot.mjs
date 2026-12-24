export function mascotState(logs,today){const done=logs.some(x=>x.date===today&&x.brushed===true);return done?{state:"celebrate",label:"오늘 양치 기록 완료"}:{state:"ready",label:"오늘 구강관리 기록을 남겨보세요"};}
