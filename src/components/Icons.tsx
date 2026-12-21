import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

type P = { size?: number; color?: string };

export function BookIcon({ size = 22, color = colors.muted }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" />
    </Svg>
  );
}

export function PathIcon({ size = 22, color = colors.muted }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M6 20c0-5 12-3 12-8S6 9 6 4" />
      <Circle cx={6} cy={4} r={1.5} />
      <Circle cx={6} cy={20} r={1.5} />
    </Svg>
  );
}

export function BellIcon({ size = 22, color = colors.muted }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" />
    </Svg>
  );
}

export function FlameIcon({ size = 16, color = colors.ember }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2 2 3 3 0-2 0-4 0-6z" />
    </Svg>
  );
}

export function CheckIcon({ size = 18, color = colors.onSaffron }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <Path d="M5 12l5 5 9-10" />
    </Svg>
  );
}

export function CloseIcon({ size = 20, color = colors.onIndigoMuted }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

export function LockIcon({ size = 14, color = colors.muted }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Rect x={5} y={11} width={14} height={9} rx={2} />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Svg>
  );
}

export function VerseIcon({ size = 20, color = colors.saffron }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M7 8h10M7 12h10M7 16h6" />
      <Rect x={3} y={4} width={18} height={16} rx={3} />
    </Svg>
  );
}

export function LampIcon({ size = 20, color = colors.saffron }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M12 3c-4 4-4 8 0 12 4-4 4-8 0-12zM5 21h14" />
    </Svg>
  );
}

export function QuestionIcon({ size = 20, color = colors.saffron }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Circle cx={12} cy={12} r={9} />
      <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" />
    </Svg>
  );
}

/** The sunrise-over-the-river mark used as the logo. */
export function SunriseMark({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 34 34">
      <Circle cx={17} cy={17} r={17} fill={colors.cream} />
      <Circle cx={17} cy={20} r={7} fill="#E8913A" />
      <Rect x={0} y={20} width={34} height={14} fill={colors.cream} />
      <Path d="M6 20h22" stroke={colors.saffron} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function SunriseHero({ size = 132 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 132 132">
      <Circle cx={66} cy={66} r={64} fill={colors.cream} />
      <Circle cx={66} cy={74} r={26} fill="#E8913A" />
      <Rect x={0} y={74} width={132} height={58} fill={colors.cream} />
      <Path d="M18 74h96" stroke={colors.saffron} strokeWidth={2} strokeLinecap="round" />
      <Path d="M66 40v-10M44 49l-7-7M88 49l7-7M34 66h-10M108 66h-10" stroke={colors.ember} strokeWidth={2} strokeLinecap="round" />
      <Path d="M30 90c12-6 24-6 36 0s24 6 36 0" stroke="#7A8FA6" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Path d="M40 104c9-4 17-4 26 0s17 4 26 0" stroke="#7A8FA6" strokeWidth={2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
