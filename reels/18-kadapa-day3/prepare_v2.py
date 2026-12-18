"""Validate and regenerate V2 timeline from one edit plan."""
import json
from pathlib import Path
HERE=Path(__file__).resolve().parent
plan=json.loads((HERE/'edit_v2.json').read_text(encoding='utf-8'))
clock=0
last=0
for s in plan['segments']:
    assert last <= s['start'] < s['end'] <= plan['source_duration']
    assert abs(s['at']-clock)<0.001
    clock+=s['end']-s['start']
    last=s['end']
assert abs(clock+plan['tail']-plan['duration'])<0.001
last=0
for cue in plan['cues']:
    assert last-0.001 <= cue['t0'] < cue['t1'] <= clock+0.001
    last=cue['t1']
def stamp(t):
    ms=round(t*1000)
    return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
(HERE/'assets/edit_v2.js').write_text('window.KADAPA_EDIT = '+json.dumps(plan,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
(HERE/'subtitles_v2.srt').write_text('\n'.join(f"{i}\n{stamp(c['t0'])} --> {stamp(c['t1'])}\n{c['text']}\n" for i,c in enumerate(plan['cues'],1)),encoding='utf-8')
print(f"Validated {plan['duration']}s and {len(plan['cues'])} subtitles")
