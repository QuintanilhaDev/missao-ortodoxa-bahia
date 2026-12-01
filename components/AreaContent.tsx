'use client';

import { useMemo, useState } from 'react';
import { ROLES, areaById, levelOf, visibleAbas, visibleModules, type AreaId, type DestId, type ModuleId } from '@/lib/data';
import { useApp } from './context';
import { Screen } from './Screens';

export function AreaContent({ area: areaId, onGoto }: { area: AreaId; onGoto?: (d: DestId) => void }) {
  const { role, demo, dispatch } = useApp();
  const area = areaById(areaId);
  const mods = useMemo(() => visibleModules(area, role), [area, role]);
  const [modId, setModId] = useState<ModuleId | null>(null);
  const [abaIdx, setAbaIdx] = useState(-1);

  const mod = mods.find((m) => m.id === modId) ?? mods[0];
  const abas = mod ? visibleAbas(mod, role) : [];
  const idx = abas.includes(abaIdx) ? abaIdx : abas[0];

  if (!mod) {
    const roleName = ROLES.find((r) => r.id === role)!.name;
    return (
      <div className="area-locked" data-locked="true">
        <div className="lock-ic" aria-hidden="true" />
        <h3>Área fechada para este perfil</h3>
        <p>O perfil <b>{roleName}</b> não acessa {area.title}. No sistema, o que o perfil não acessa nem aparece no menu.</p>
        <p className="hint">Troque o perfil em “Ver como” para entrar.</p>
      </div>
    );
  }
  const aba = mod.abas[idx];
  const level = levelOf(aba, role);

  return (
    <div className="area-content" data-module={mod.id}>
      {mods.length > 1 ? (
        <div className="seg" role="tablist" aria-label="Módulos desta área">
          {mods.map((m) => (
            <button key={m.id} role="tab" type="button" aria-selected={m.id === mod.id} className={m.id === mod.id ? 'on' : ''} onClick={() => { setModId(m.id); setAbaIdx(-1); }}>
              {m.name}
            </button>
          ))}
        </div>
      ) : null}
      <p className="purpose">{mod.purpose}</p>
      {abas.length > 1 ? (
        <div className="tabs" role="tablist" aria-label={`Abas de ${mod.name}`}>
          {abas.map((i) => (
            <button key={i} role="tab" type="button" aria-selected={i === idx} className={i === idx ? 'on' : ''} onClick={() => setAbaIdx(i)}>
              {mod.abas[i].name}
            </button>
          ))}
        </div>
      ) : null}
      <div className="screen-wrap" key={`${mod.id}-${idx}-${role}`}>
        <Screen aba={aba} level={level} role={role} s={demo} d={dispatch} goto={(d) => onGoto?.(d as DestId)} />
      </div>
    </div>
  );
}
