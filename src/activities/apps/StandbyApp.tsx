import React, { useEffect, useMemo, useState } from 'react';
import { ButtonHints, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';
import { computeChineseAlmanac, getMonthCalendarGrid } from '../../utils/almanac';
import { useButtonEvent } from '../../utils/useButtonEvent';

interface StandbyAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

const WEEKDAY_HEADERS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const StandbyApp: React.FC<StandbyAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  // 0 = Dual Normal + Lunar Monthly Calendar, 1 = MetalioPlus StandBy Clock, 2 = Detailed Almanac (Lịch Vạn Niên)
  const [faceIdx, setFaceIdx] = useState(0);
  const [immersive, setImmersive] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth0, setViewMonth0] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date();
      setNow((prev) =>
        prev.getMinutes() === d.getMinutes() &&
        prev.getHours() === d.getHours() &&
        prev.getDate() === d.getDate()
          ? prev
          : d
      );
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth0 + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth0(d.getMonth());
  };

  useButtonEvent(lastButtonEvent, (btn) => {
    if (btn === 'Back') onBack();
    else if (btn === 'Left') {
      setFaceIdx((f) => (f + 2) % 3);
    } else if (btn === 'Right') {
      setFaceIdx((f) => (f + 1) % 3);
    } else if (btn === 'Up' && faceIdx === 0) {
      shiftMonth(-1);
    } else if (btn === 'Down' && faceIdx === 0) {
      shiftMonth(1);
    } else if (btn === 'Confirm') {
      setImmersive((v) => !v);
    }
  });

  const selectedDayKey = `${selectedDate.getFullYear()}-${selectedDate.getMonth()}-${selectedDate.getDate()}`;
  const selectedAlmanac = useMemo(() => computeChineseAlmanac(selectedDate), [selectedDayKey]);
  const monthGrid = useMemo(() => getMonthCalendarGrid(viewYear, viewMonth0), [viewYear, viewMonth0]);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return (
    <>
      {!immersive && <StatusBar settings={settings} leftLabel="Calendar & StandBy" />}

      <div className="cm-body" style={{ padding: '10px 16px', gap: 10, overflowY: 'auto' }}>
        {/* MetalioPlus V1.0 Segmented Control */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            padding: 3,
            borderRadius: 12,
            background: 'rgba(128,128,128,0.16)',
            gap: 3,
          }}
        >
          {['Dual Calendar', 'StandBy Clock', 'Almanac'].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setFaceIdx(idx)}
              style={{
                border: 'none',
                borderRadius: 9,
                padding: '6px 4px',
                fontSize: 11,
                fontWeight: 700,
                background: faceIdx === idx ? 'var(--paper)' : 'transparent',
                color: 'var(--ink)',
                boxShadow: faceIdx === idx ? '0 2px 6px rgba(0,0,0,0.12)' : 'none',
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {faceIdx === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Month Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                style={{
                  border: '1px solid rgba(128,128,128,0.3)',
                  borderRadius: 999,
                  background: 'transparent',
                  color: 'var(--ink)',
                  padding: '4px 12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ◀
              </button>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 800 }}>
                  Tháng {viewMonth0 + 1}, {viewYear}
                </div>
                <div style={{ fontSize: 11, opacity: 0.72 }}>
                  Dương lịch &amp; Âm lịch (Normal + Lunar)
                </div>
              </div>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                style={{
                  border: '1px solid rgba(128,128,128,0.3)',
                  borderRadius: 999,
                  background: 'transparent',
                  color: 'var(--ink)',
                  padding: '4px 12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ▶
              </button>
            </div>

            {/* 7-column Dual Calendar Grid */}
            <div className="ios-glass-card" style={{ padding: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 6 }}>
                {WEEKDAY_HEADERS.map((w, i) => (
                  <div
                    key={w}
                    style={{
                      textAlign: 'center',
                      fontSize: 10.5,
                      fontWeight: 800,
                      color: i === 0 ? '#ff375f' : 'var(--muted-ink)',
                    }}
                  >
                    {w}
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                {monthGrid.map((cell, idx) => {
                  const isSelected =
                    cell.date.toDateString() === selectedDate.toDateString();
                  const isFirstLunar = cell.lunarDay === 1 || cell.lunarDay === 15;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDate(cell.date)}
                      style={{
                        border: cell.isToday ? '1.5px solid #0a84ff' : '1px solid transparent',
                        borderRadius: 12,
                        padding: '5px 2px',
                        background: isSelected
                          ? '#0a84ff'
                          : cell.isToday
                          ? 'rgba(10, 132, 255, 0.14)'
                          : 'transparent',
                        color: isSelected ? '#ffffff' : 'var(--ink)',
                        opacity: cell.inCurrentMonth ? 1 : 0.35,
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <span style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.1 }}>
                        {cell.gregDay}
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: isFirstLunar ? 800 : 500,
                          color: isSelected
                            ? '#ffffff'
                            : isFirstLunar
                            ? '#ff375f'
                            : 'var(--muted-ink)',
                        }}
                      >
                        {cell.lunarBadge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day Dual Detail Card */}
            <div className="ios-glass-card" style={{ padding: '12px 14px', display: 'grid', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 800 }}>
                  {selectedAlmanac.weekdayVi}, {selectedAlmanac.gregFullVi}
                </span>
                <span className="cm-pill">{selectedAlmanac.currentTerm}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0a84ff' }}>
                Âm lịch: {selectedAlmanac.lunarDateVi}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.78 }}>
                Ngày {selectedAlmanac.dayCanChiVi} · {selectedAlmanac.clash} · Nên: {selectedAlmanac.yiVi.slice(0, 3).join(', ')}
              </div>
            </div>
          </div>
        )}

        {faceIdx === 1 && (
          <div
            className="ios-glass-card"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              textAlign: 'center',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: '#ff375f', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {selectedAlmanac.weekdayVi} · {selectedAlmanac.gregFullVi}
            </div>
            <div
              style={{
                fontSize: 96,
                fontWeight: 800,
                lineHeight: 0.92,
                letterSpacing: '-0.04em',
              }}
            >
              {hh}:{mm}
            </div>
            <div
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                background: 'rgba(10,132,255,0.14)',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              Âm lịch: {selectedAlmanac.lunarDateVi}
            </div>
            <div style={{ fontSize: 12, opacity: 0.72 }}>
              Tiết {selectedAlmanac.currentTerm} · Còn {selectedAlmanac.daysToNextTerm} ngày tới {selectedAlmanac.nextTerm}
            </div>
          </div>
        )}

        {faceIdx === 2 && (
          <div
            className="ios-glass-card"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(128,128,128,0.28)',
                paddingBottom: 10,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              <span>{selectedAlmanac.gregFullVi}</span>
              <span>{selectedAlmanac.weekdayVi}</span>
            </div>

            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.8 }}>
                Năm {selectedAlmanac.yearCanChiVi} ({selectedAlmanac.zodiacVi}) · Ngày {selectedAlmanac.dayCanChiVi}
              </div>
              <div style={{ fontSize: 38, fontWeight: 900, margin: '10px 0 6px' }}>
                {selectedAlmanac.lunarShortVi}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.82 }}>
                {selectedAlmanac.lunarDateStr} · Tiết {selectedAlmanac.currentTerm} · {selectedAlmanac.clash}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                borderTop: '1px solid rgba(128,128,128,0.28)',
                paddingTop: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#30d158', marginBottom: 4 }}>
                  NÊN LÀM (宜)
                </div>
                <div style={{ fontSize: 12.5, lineHeight: 1.55 }}>{selectedAlmanac.yiVi.join(' · ')}</div>
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#ff375f', marginBottom: 4 }}>
                  KIÊNG KỴ (忌)
                </div>
                <div style={{ fontSize: 12.5, lineHeight: 1.55 }}>{selectedAlmanac.jiVi.join(' · ')}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {!immersive && (
        <ButtonHints
          settings={settings}
          labels={['Back', 'Immersive', 'Prev Face', 'Next Face']}
          onPress={onButton}
        />
      )}
    </>
  );
};
