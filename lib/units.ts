import { tr } from './i18n'
import type { Settings } from './types'

/** 저장값은 항상 kg · km · ℃ · ml 이고, 화면에서만 바꿔 보여 줍니다. */
export type WeightUnit = 'kg' | 'lb'
export type DistanceUnit = 'km' | 'mi'
export type TempUnit = 'c' | 'f'
export interface Units { weight: WeightUnit; distance: DistanceUnit; temp: TempUnit }

const LB_PER_KG = 2.2046226218
const MI_PER_KM = 0.6213711922
const ML_PER_FLOZ = 29.5735295625

/** 사용자가 고르지 않았으면 기기 지역이 미국일 때만 야드파운드법을 씁니다. */
export function getUnits(settings: Settings, language = typeof navigator !== 'undefined' ? navigator.language : ''): Units {
  const us = /-US$/i.test(language)
  return {
    weight: settings.weightUnit ?? (us ? 'lb' : 'kg'),
    distance: settings.distanceUnit ?? (us ? 'mi' : 'km'),
    temp: settings.tempUnit ?? (us ? 'f' : 'c'),
  }
}

const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits

export const weightFromKg = (kg: number, unit: WeightUnit) => round(unit === 'lb' ? kg * LB_PER_KG : kg)
export const weightToKg = (value: number, unit: WeightUnit) => round(unit === 'lb' ? value / LB_PER_KG : value, 3)
export const distanceFromKm = (km: number, unit: DistanceUnit) => round(unit === 'mi' ? km * MI_PER_KM : km, 2)
export const distanceToKm = (value: number, unit: DistanceUnit) => round(unit === 'mi' ? value / MI_PER_KM : value, 3)
export const tempFromC = (c: number, unit: TempUnit) => round(unit === 'f' ? (c * 9) / 5 + 32 : c)
export const tempToC = (value: number, unit: TempUnit) => round(unit === 'f' ? ((value - 32) * 5) / 9 : value, 2)
/** 음수량 단위는 체중 단위를 따릅니다. */
export const waterFromMl = (ml: number, unit: WeightUnit) => (unit === 'lb' ? round(ml / ML_PER_FLOZ) : Math.round(ml))
export const waterToMl = (value: number, unit: WeightUnit) => Math.round(unit === 'lb' ? value * ML_PER_FLOZ : value)

export const waterUnit = (unit: WeightUnit) => (unit === 'lb' ? 'fl oz' : 'ml')
export const tempSymbol = (unit: TempUnit) => (unit === 'f' ? '°F' : '°C')
export const weightText = (kg: number, unit: WeightUnit) => tr('{0} {1}', [weightFromKg(kg, unit), unit])
