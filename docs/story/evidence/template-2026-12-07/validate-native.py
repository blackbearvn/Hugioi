#!/usr/bin/env python3
"""Validate export-story.cjs schemaVersion 1, not the skill's nodes schema.

Usage: python3 validate-native.py path/to/hoi_thoai_hu_gioi.yaml [--self-test]
The exporter writes JSON (valid YAML 1.2); no runtime files are changed.
"""
import copy
import json
import re
import sys
from collections import Counter
from pathlib import Path

REF = re.compile(r"\b(g|q_[a-z0-9_]+)\.([a-z][a-z0-9_]*)\b")
STR = re.compile(r"'[^']*'|\"[^\"]*\"")
QUEST = re.compile(r"q_(main|side|hid|daily|weekly|event)_[a-z0-9_]+$")


def validate(data):
    errors, warnings = [], []

    def check(ok, message):
        if not ok:
            errors.append(message)

    def index(key):
        rows = data[key]
        ids = [r['id'] for r in rows]
        check(len(ids) == len(set(ids)), key + ': duplicate id')
        return {r['id']: r for r in rows}

    check(data.get('schemaVersion') == 1, 'unsupported schemaVersion')
    quests, scenes, lines, flags = (index(k) for k in ('quests', 'scenes', 'lines', 'flags'))
    used_lines, assigned_flags, read_flags = set(), set(), set()
    callback_keys = Counter()

    def condition(expr, where):
        check(isinstance(expr, str) and bool(expr.strip()), where + ': condition must be text')
        for scope, name in REF.findall(STR.sub('', str(expr))):
            if scope.startswith('q_'):
                check(scope in quests, where + ': missing quest ' + scope)
                if name in ('started', 'completed', 'failed'):
                    continue
            fid = scope + '.' + name
            check(fid in flags, where + ': undeclared flag ' + fid)
            read_flags.add(fid)

    def assignment(fid, value, where):
        check(fid in flags, where + ': undeclared assignment ' + str(fid))
        f = flags.get(fid, {})
        if f.get('type') == 'enum':
            check(value in f['values'], where + ': invalid enum value ' + str(value))
        elif f.get('type') == 'bool':
            check(type(value) is bool, where + ': non-boolean value')
        assigned_flags.add(fid)

    def references(ids, where):
        check(bool(ids), where + ': empty line list')
        for lid in ids:
            check(lid in lines, where + ': missing line ' + lid)
            used_lines.add(lid)

    for lid, row in lines.items():
        check(bool(row.get('text', '').strip()), lid + ': empty text')
        check(row.get('kind') in ('dialogue', 'narration'), lid + ': invalid kind')
        check(bool(row.get('speaker')), lid + ': missing speaker')
        check(row.get('speaker') != 'MC', lid + ': use {player_name}')

    for sid, scene in scenes.items():
        variants = scene.get('variants', [])
        check(sum(v.get('default') is True for v in variants) == 1, sid + ': exactly one default required')
        check(len({v['id'] for v in variants}) == len(variants), sid + ': duplicate variant')
        for v in variants:
            condition(v.get('condition'), v['id'])
            references(v.get('lines', []), v['id'])
        choices = scene.get('choices', [])
        check(len({c['id'] for c in choices}) == len(choices), sid + ': duplicate choice')
        if choices:
            check(any(c.get('condition') == 'true' for c in choices), sid + ': no unlocked choice')
        for c in choices:
            where = sid + '/' + c['id']
            check(bool(c.get('text', '').strip()), where + ': empty label')
            condition(c.get('condition'), where)
            target = c.get('goto')
            check(target is None or target in scenes, where + ': missing goto ' + str(target))
            if target in scenes:
                check(scenes[target].get('quest') == scene.get('quest'), where + ': cross-quest edge')
            references(c.get('lines', []), where)
            check(c.get('callback') in c.get('lines', []), where + ': callback not in reaction')
            for a in c.get('sets', []):
                assignment(a['flag'], a['value'], where)
            for fx in c.get('effects', []):
                condition(fx.get('condition'), where)
                if fx['variable'].startswith('g.'):
                    assignment(fx['variable'], fx.get('set'), where)

    for cb in data['callbacks']:
        where = cb.get('scene', '') + '/' + cb.get('choice', '')
        scene = scenes.get(cb.get('scene'), {})
        choice = next((c for c in scene.get('choices', []) if c['id'] == cb.get('choice')), {})
        check(bool(choice), where + ': missing callback choice')
        check(cb.get('status') == 'written', where + ': unwritten callback')
        check(cb.get('line') in lines, where + ': missing callback line')
        check(cb.get('timing') == 'immediate', where + ': unknown callback timing')
        check(cb.get('line') in choice.get('lines', []), where + ': callback not on chosen branch')
        actual = [(a['flag'], a['value']) for a in choice.get('sets', [])]
        actual += [(f['variable'], f.get('set')) for f in choice.get('effects', []) if f['variable'].startswith('g.')]
        # Some callbacks are deliberately narrative-only (opening route choice
        # and relation replies). They still need a real reaction line, but do
        # not mutate a global flag; route context is kept by the owning runtime.
        if cb.get('flag') is None:
            check(not actual, where + ': runtime-only callback has a flag assignment')
        else:
            assignment(cb['flag'], cb['value'], where)
            check((cb['flag'], cb['value']) in actual, where + ': callback flag not assigned here')
        if cb.get('condition') is not None:
            condition(cb['condition'], where)
        callback_keys[(cb.get('scene'), cb.get('choice'), cb.get('flag'), cb.get('value'))] += 1
        if cb.get('flag') is not None:
            read_flags.add(cb['flag'])  # immediate reaction is the enacted consequence

    for sid, scene in scenes.items():
        for c in scene.get('choices', []):
            expected = [(a['flag'], a['value']) for a in c.get('sets', [])]
            expected += [(f['variable'], f.get('set')) for f in c.get('effects', []) if f['variable'].startswith('g.')]
            for fid, value in expected:
                check(callback_keys[(sid, c['id'], fid, value)] == 1, sid + '/' + c['id'] + ': missing/duplicate flag callback')

    paths = 0
    for qid, q in quests.items():
        match = QUEST.fullmatch(qid)
        check(bool(match) and match[1] == q.get('kind'), qid + ': invalid quest id/kind')
        check(bool(q.get('title')), qid + ': missing title')
        condition(q.get('condition'), qid)
        own = {s for s, row in scenes.items() if row.get('quest') == qid}
        check(own == set(q.get('scenes', [])), qid + ': inconsistent scene ownership')
        check(q.get('entry') in own, qid + ': invalid entry')
        check(all(v >= 0 for v in q.get('reward', {}).values() if isinstance(v, (int, float))), qid + ': negative reward')
        visiting, reached, memo = set(), set(), {}

        def walk(sid):
            if sid not in own:
                return 0
            reached.add(sid)
            if sid in visiting:
                check(False, qid + ': cycle at ' + sid)
                return 0
            if sid in memo:
                return memo[sid]
            visiting.add(sid)
            opts = scenes[sid].get('choices', [])
            check(bool(opts), sid + ': dead end without completing choice')
            count = sum(1 if c.get('goto') is None else walk(c['goto']) for c in opts)
            visiting.remove(sid)
            memo[sid] = count
            return count

        paths += walk(q.get('entry'))
        check(own == reached, qid + ': unreachable scene')

    for char in data.get('characters', []):
        for memory in char.get('memories', []):
            condition(memory.get('condition'), char['id'])
            check(memory.get('line') in lines, char['id'] + ': missing memory line')
    check(used_lines == set(lines), 'unreferenced lines')
    for fid in read_flags:
        check(fid in assigned_flags, fid + ': read but never assigned')
    for fid in assigned_flags - read_flags:
        if not fid.endswith('.completed'):
            warnings.append(fid + ': assigned but not read')
    counts = {'quests': len(quests), 'main': sum(q['kind'] == 'main' for q in quests.values()),
              'stages': sum(bool(s.get('quest')) for s in scenes.values()), 'terminalPaths': paths,
              'scenes': len(scenes), 'lines': len(lines),
              'choices': sum(len(s.get('choices', [])) for s in scenes.values()), 'callbacks': len(data['callbacks'])}
    check(counts == data.get('counts'), 'counts do not match actual graph')
    return {'counts': counts, 'flags_assigned': len(assigned_flags), 'flags_read': len(read_flags),
            'errors': errors, 'warnings': warnings}


if __name__ == '__main__':
    data = json.loads(Path(sys.argv[1]).read_text())
    result = validate(data)
    if '--self-test' in sys.argv:
        mutations = {
            'missing_default': lambda d: d['scenes'][0]['variants'][0].pop('default'),
            'missing_reaction': lambda d: d['scenes'][0]['choices'][0].update(callback='missing'),
            'missing_callback': lambda d: d['callbacks'].pop(0),
            'missing_target': lambda d: d['scenes'][0]['choices'][0].update(goto='missing'),
            'cross_quest': lambda d: d['scenes'][0]['choices'][0].update(goto='dlg_mq_02_s1'),
            'cycle': lambda d: d['scenes'][0]['choices'][0].update(goto=d['scenes'][0]['id']),
            'all_choices_locked': lambda d: [c.update(condition='stat.dao_tam >= 40') for c in d['scenes'][0]['choices']],
            'invalid_enum': lambda d: d['scenes'][0]['choices'][0]['sets'][0].update(value='Z'),
        }
        result['negative_fixtures'] = {}
        for name, change in mutations.items():
            broken = copy.deepcopy(data)
            change(broken)
            caught = bool(validate(broken)['errors'])
            result['negative_fixtures'][name] = caught
            if not caught:
                result['errors'].append('negative fixture escaped: ' + name)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    sys.exit(1 if result['errors'] else 0)
