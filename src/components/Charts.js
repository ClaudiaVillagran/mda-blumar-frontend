import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { chartPalette, fmt } from '../logic';

const FONT = 'Segoe UI, Arial, sans-serif';
const TXT = '#536b80';

// Escala el SVG al ancho disponible manteniendo el tamaño lógico del canvas original
function Scaled({ w, h, children }) {
  const [width, setWidth] = useState(0);
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ width: '100%' }}>
      {width > 0 && (
        <Svg width={width} height={(width * h) / w} viewBox={`0 0 ${w} ${h}`}>
          {children}
        </Svg>
      )}
    </View>
  );
}

const Label = ({ x, y, children, anchor = 'start', size = 12, bold, fill = TXT }) => (
  <SvgText x={x} y={y} fontSize={size} fontWeight={bold ? 'bold' : 'normal'} fill={fill} textAnchor={anchor} fontFamily={FONT}>
    {children}
  </SvgText>
);

export function DailyStackChart({ daily }) {
  const w = 900, h = 360;
  if (!daily.length) return <Scaled w={w} h={h}><Label x={w / 2} y={h / 2} anchor="middle" size={13}>No hay descargas finalizadas para el período seleccionado.</Label></Scaled>;
  const max = Math.max(1, ...daily.map((d) => d.vals.reduce((a, v) => a + v, 0)));
  const left = 65, right = 20, top = 20, bottom = 65, plotH = h - top - bottom, plotW = w - left - right;
  const slot = plotW / daily.length, bw = Math.min(62, slot * 0.62);
  return (
    <Scaled w={w} h={h}>
      <Label x={15} y={15} size={11}>Toneladas</Label>
      {[0, 1, 2, 3, 4].map((i) => {
        const y = top + (plotH * i) / 4;
        return (
          <React.Fragment key={i}>
            <Line x1={left} y1={y} x2={w - right} y2={y} stroke="#e8eef4" />
            <Label x={left - 9} y={y + 4} anchor="end" size={11}>{fmt(max * (1 - i / 4), 0, 0)}</Label>
          </React.Fragment>
        );
      })}
      {daily.map((d, i) => {
        const x = left + i * slot + (slot - bw) / 2;
        let base = top + plotH;
        const rects = d.vals.map((v, j) => {
          if (v <= 0) return null;
          const bh = (v / max) * plotH; base -= bh;
          return <Rect key={j} x={x} y={base} width={bw} height={bh} fill={chartPalette[j % chartPalette.length]} />;
        });
        const dayTotal = d.vals.reduce((a, v) => a + v, 0);
        return (
          <React.Fragment key={d.date}>
            {rects}
            <Label x={x + bw / 2} y={Math.max(12, base - 7)} anchor="middle" size={10} bold>{fmt(dayTotal, 0, 1)}</Label>
            <Label x={x + bw / 2} y={h - bottom + 22} anchor="middle" size={11}>{d.date.slice(5)}</Label>
          </React.Fragment>
        );
      })}
    </Scaled>
  );
}

function arc(cx, cy, r, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z`;
}

export function SpeciesPieChart({ sp }) {
  const w = 600, h = 340;
  const total = sp.reduce((a, x) => a + x.value, 0);
  if (!total) return <Scaled w={w} h={h}><Label x={w / 2} y={h / 2} anchor="middle" size={13}>Sin toneladas por especie en el período.</Label></Scaled>;
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.34;
  let angle = -Math.PI / 2;
  return (
    <Scaled w={w} h={h}>
      {sp.map((x) => {
        const next = angle + (x.value / total) * Math.PI * 2;
        const color = chartPalette[x.index % chartPalette.length];
        const el = sp.length === 1
          ? <Circle key={x.label} cx={cx} cy={cy} r={r} fill={color} />
          : <Path key={x.label} d={arc(cx, cy, r, angle, next)} fill={color} />;
        angle = next;
        return el;
      })}
      <Circle cx={cx} cy={cy} r={r * 0.56} fill="#fff" />
      <Label x={cx} y={cy} anchor="middle" size={17} bold fill="#193650">{fmt(total, 0, 1)}</Label>
      <Label x={cx} y={cy + 18} anchor="middle" size={11} fill="#6a7f91">toneladas</Label>
    </Scaled>
  );
}

export function PlantsBarChart({ entries }) {
  const w = 900, h = 340;
  if (!entries.length) return <Scaled w={w} h={h}><Label x={w / 2} y={h / 2} anchor="middle" size={13}>No hay abastecimiento registrado para el período.</Label></Scaled>;
  const maxP = Math.max(1, ...entries.map((x) => x[1]));
  const leftP = 240, rightP = 55, topP = 18, rowH = Math.max(34, (h - 35) / entries.length);
  const realH = Math.max(h, topP + rowH * entries.length + 10);
  return (
    <Scaled w={w} h={realH}>
      {entries.map(([name, val], i) => {
        const y = topP + i * rowH, barW = ((w - leftP - rightP) * val) / maxP;
        return (
          <React.Fragment key={name}>
            <Rect x={leftP} y={y + 3} width={barW} height={19} fill="#1769a7" />
            <Label x={leftP - 10} y={y + 17} anchor="end">{name.slice(0, 32)}</Label>
            <Label x={leftP + barW + 8} y={y + 17} size={11}>{fmt(val) + ' t'}</Label>
          </React.Fragment>
        );
      })}
    </Scaled>
  );
}
