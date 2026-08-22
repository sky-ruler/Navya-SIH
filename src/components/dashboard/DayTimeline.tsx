"use client";
import { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceArea,
} from "recharts";
import { Camera, Wind, Thermometer, Droplets, Brain, ChevronLeft, ChevronRight } from "lucide-react";
import { RISK_COLOR, RISK_LABEL, RISK_EMOJI, STAGE_LABEL } from "@/lib/utils";
import type { DeteriorationDataPoint, AIPrediction, SensorReading, ImageAssessment } from "@/lib/types";

interface Props {
  trajectory: DeteriorationDataPoint[];
  predictions: AIPrediction[];
  readings: SensorReading[];
  images: ImageAssessment[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ChartTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as DeteriorationDataPoint;
  return (
    <div className="rounded-xl border border-[#D8EDD8] bg-white p-3 text-xs shadow-lg">
      <p className="font-bold text-[#1A2E1A] mb-1">{d.day}</p>
      <p className="font-semibold" style={{ color: RISK_COLOR[d.riskLevel] }}>
        {RISK_EMOJI[d.riskLevel]} {RISK_LABEL[d.riskLevel]}
      </p>
      <p className="text-[#7A9A7A] mt-0.5">Score: {d.riskScore}/100</p>
      {d.vocChange !== undefined && <p className="text-[#7A9A7A]">VOC Δ: +{d.vocChange.toFixed(1)}%</p>}
      {d.temperature !== undefined && <p className="text-[#7A9A7A]">Temp: {d.temperature.toFixed(1)}°C</p>}
    </div>
  );
}

export function DayTimeline({ trajectory, predictions, readings, images }: Props) {
  const [selectedDay, setSelectedDay] = useState(trajectory.length - 1);
  const day = trajectory[selectedDay];

  const pred = predictions[Math.min(selectedDay, predictions.length - 1)];

  const dayReadings = readings.filter((r) => {
    return new Date(r.timestamp).toDateString() === new Date(day.timestamp).toDateString();
  });
  const latestReading = dayReadings.length > 0 ? dayReadings[dayReadings.length - 1] : readings[readings.length - 1];

  const image = images.find((img) =>
    new Date(img.timestamp).toDateString() === new Date(day.timestamp).toDateString()
  ) ?? images[Math.min(selectedDay, images.length - 1)];

  return (
    <div className="space-y-5">
      {/* Chart */}
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={trajectory} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
          <ReferenceArea y1={0}  y2={30} fill="#FFEBEE" fillOpacity={0.35} />
          <ReferenceArea y1={30} y2={55} fill="#FFF3E0" fillOpacity={0.35} />
          <ReferenceArea y1={55} y2={100} fill="#E8F5E8" fillOpacity={0.35} />
          <CartesianGrid strokeDasharray="3 3" stroke="#E8F0E8" vertical={false} />
          <XAxis dataKey="day" tick={{ fill: "#7A9A7A", fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} ticks={[0, 30, 55, 100]} tick={{ fill: "#7A9A7A", fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <ReferenceLine y={30} stroke="#EF9A9A" strokeDasharray="4 3" strokeOpacity={0.7} />
          <ReferenceLine y={55} stroke="#FFCC80" strokeDasharray="4 3" strokeOpacity={0.7} />
          <Line
            type="monotone" dataKey="riskScore" strokeWidth={3} stroke="#2D7A4F"
            dot={(props) => {
              const d = props.payload as DeteriorationDataPoint;
              const idx = trajectory.indexOf(d);
              const isSelected = idx === selectedDay;
              return (
                <circle
                  key={props.key} cx={props.cx} cy={props.cy}
                  r={isSelected ? 9 : 5}
                  fill={RISK_COLOR[d.riskLevel]}
                  stroke="white" strokeWidth={isSelected ? 3 : 1.5}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedDay(idx)}
                />
              );
            }}
            activeDot={{ r: 7, stroke: "white", strokeWidth: 2, style: { cursor: "pointer" } }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Zone legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-medium text-[#7A9A7A]">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-[#FFEBEE] border border-[#EF9A9A]"/>🔴 Action Required</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-[#FFF3E0] border border-[#FFCC80]"/>🟠 Monitor</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-[#E8F5E8] border border-[#B8D8B8]"/>🟢 Stable</span>
      </div>

      {/* Day selector */}
      <div className="flex items-center gap-2 overflow-x-auto py-1">
        <span className="shrink-0 text-sm font-semibold text-[#7A9A7A]">Jump to day:</span>
        <div className="flex gap-2">
          {trajectory.map((d, i) => (
            <button
              key={d.day}
              onClick={() => setSelectedDay(i)}
              className="flex shrink-0 flex-col items-center gap-1 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-all"
              style={
                selectedDay === i
                  ? { borderColor: RISK_COLOR[d.riskLevel], backgroundColor: RISK_COLOR[d.riskLevel], color: "white", boxShadow: `0 4px 12px ${RISK_COLOR[d.riskLevel]}40` }
                  : { borderColor: "#D8EDD8", backgroundColor: "white", color: "#4A6A4A" }
              }
            >
              <span>{d.day}</span>
              <span className="text-base">{RISK_EMOJI[d.riskLevel]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Day detail panel */}
      <div className="rounded-2xl border-2 bg-[#FAFDF8] p-5 space-y-4 transition-all"
        style={{ borderColor: `${RISK_COLOR[day.riskLevel]}50` }}>
        {/* Panel header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xl font-black text-[#1A2E1A]">{day.day} — Detail View</span>
              <span className="rounded-full px-3 py-1 text-sm font-bold"
                style={{ color: RISK_COLOR[day.riskLevel], backgroundColor: `${RISK_COLOR[day.riskLevel]}18`, border: `1.5px solid ${RISK_COLOR[day.riskLevel]}40` }}>
                {RISK_EMOJI[day.riskLevel]} {RISK_LABEL[day.riskLevel]}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#7A9A7A]">
              Condition Score: <strong style={{ color: RISK_COLOR[day.riskLevel] }}>{day.riskScore}/100</strong>
              &nbsp;·&nbsp;{STAGE_LABEL[day.stage]}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelectedDay(Math.max(0, selectedDay - 1))} disabled={selectedDay === 0}
              className="rounded-xl border border-[#D8EDD8] p-2 text-[#4A6A4A] disabled:opacity-30 hover:border-[#2D7A4F] hover:text-[#2D7A4F] transition-all">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setSelectedDay(Math.min(trajectory.length - 1, selectedDay + 1))} disabled={selectedDay === trajectory.length - 1}
              className="rounded-xl border border-[#D8EDD8] p-2 text-[#4A6A4A] disabled:opacity-30 hover:border-[#2D7A4F] hover:text-[#2D7A4F] transition-all">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Three cards */}
        <div className="grid gap-3 sm:grid-cols-3">
          {/* Visual */}
          <div className="rounded-xl border border-[#D8EDD8] bg-white p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F5E8]">
                <Camera className="h-3.5 w-3.5 text-[#2D7A4F]" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#1A2E1A]">Visual Quality</span>
            </div>
            {image ? (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#7A9A7A]">Quality</span>
                  <span className="text-lg font-black" style={{ color: image.visualQualityScore > 70 ? "#2D7A4F" : image.visualQualityScore > 40 ? "#D4720A" : "#C62828" }}>
                    {image.visualQualityScore}<span className="text-xs font-normal text-[#7A9A7A]">/100</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E8F0E8]">
                  <div className="h-full rounded-full" style={{ width: `${image.visualQualityScore}%`, backgroundColor: image.visualQualityScore > 70 ? "#2D7A4F" : image.visualQualityScore > 40 ? "#D4720A" : "#C62828" }} />
                </div>
                <p className="text-sm font-semibold capitalize text-[#1A2E1A]">{image.ripenessStage}</p>
                {image.notes && <p className="text-xs text-[#7A9A7A] leading-4 border-t border-[#E8F0E8] pt-2 mt-1">{image.notes}</p>}
              </div>
            ) : <p className="text-sm text-[#7A9A7A]">No image captured this day</p>}
          </div>

          {/* Sensors */}
          <div className="rounded-xl border border-[#D8EDD8] bg-white p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E3F2FD]">
                <Wind className="h-3.5 w-3.5 text-[#1565C0]" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#1A2E1A]">Sensor Readings</span>
            </div>
            {latestReading ? (
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 text-sm text-[#7A9A7A]"><Thermometer className="h-3.5 w-3.5" />Temperature</span>
                  <span className="text-base font-bold text-[#D4720A]">{latestReading.temperature.toFixed(1)}°C</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 text-sm text-[#7A9A7A]"><Droplets className="h-3.5 w-3.5" />Humidity</span>
                  <span className="text-base font-bold text-[#1565C0]">{latestReading.humidity.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 text-sm text-[#7A9A7A]"><Wind className="h-3.5 w-3.5" />Gas Activity</span>
                  <span className="text-base font-bold" style={{ color: (latestReading.vocChange ?? 0) > 20 ? "#C62828" : (latestReading.vocChange ?? 0) > 8 ? "#D4720A" : "#2D7A4F" }}>
                    +{(latestReading.vocChange ?? 0).toFixed(1)}%
                  </span>
                </div>
              </div>
            ) : <p className="text-sm text-[#7A9A7A]">No readings for this day</p>}
          </div>

          {/* AI */}
          <div className="rounded-xl border border-[#D8EDD8] bg-white p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3E5F5]">
                <Brain className="h-3.5 w-3.5 text-[#7B1FA2]" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#1A2E1A]">AI Assessment</span>
            </div>
            {pred ? (
              <div className="space-y-2">
                <p className="text-sm font-bold" style={{ color: RISK_COLOR[pred.riskLevel] }}>
                  {RISK_EMOJI[pred.riskLevel]} {RISK_LABEL[pred.riskLevel]}
                </p>
                <p className="text-xs text-[#4A6A4A] leading-4">{pred.explanation.split(".")[0]}.</p>
                <div className="mt-2 rounded-lg bg-[#E8F5E8] px-2.5 py-2 text-xs font-semibold text-[#2D7A4F]">
                  → {pred.recommendation.split(".")[0]}
                </div>
              </div>
            ) : <p className="text-sm text-[#7A9A7A]">No AI assessment</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
