import { ColorMode, ThemeId } from '../types';

export interface MindGridPalette {
  id: ThemeId;
  name: string;
  description: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  cardBorder: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  gridBorder: string;
  gridLine: string;
  cellBg: string;
  cellGivenBg: string;
  cellSelected: string;
  cellPeer: string;
  cellSameNumber: string;
  cellError: string;
  cellErrorText: string;
  cellHint: string;
  blockBg: string;
  blockText: string;
  success: string;
  warning: string;
  danger: string;
}

const LIGHT_THEMES: Record<ThemeId, MindGridPalette> = {
  'cozy-sage': {
    id: 'cozy-sage',
    name: 'Cozy Sage',
    description: 'Soft sage & slate blue inspired by calm morning notebooks',
    background: '#BED0CB',
    surface: '#F7F5EE',
    surfaceAlt: '#E6EEEC',
    cardBorder: '#9EB2AC',
    text: '#3A4F5E',
    textMuted: '#637885',
    primary: '#7290A5',
    primaryText: '#FFFFFF',
    accent: '#FBE59E',
    accentSoft: '#F9EDC7',
    gridBorder: '#5B768B',
    gridLine: '#4F677A',
    cellBg: '#DCE4E2',
    cellGivenBg: '#D4DFDC',
    cellSelected: '#F6A69D',
    cellPeer: '#EBF0D5',
    cellSameNumber: '#FBE59E',
    cellError: '#F6A69D',
    cellErrorText: '#6F1D1B',
    cellHint: '#CBE8D5',
    blockBg: '#465D70',
    blockText: '#F7F5EE',
    success: '#4D9078',
    warning: '#D4A045',
    danger: '#C95D52',
  },
  'warm-oat': {
    id: 'warm-oat',
    name: 'Warm Oat',
    description: 'Creamy parchment & terracotta tones',
    background: '#F2EBE1',
    surface: '#FCF9F4',
    surfaceAlt: '#EAE0D2',
    cardBorder: '#D8CBB8',
    text: '#3A2E28',
    textMuted: '#7A6B60',
    primary: '#B56B4F',
    primaryText: '#FFFFFF',
    accent: '#E2A86B',
    accentSoft: '#F7E3CA',
    gridBorder: '#7D5A4B',
    gridLine: '#D6C8B8',
    cellBg: '#FFFDF9',
    cellGivenBg: '#F1E8DC',
    cellSelected: '#F7D7B5',
    cellPeer: '#F2EAE0',
    cellSameNumber: '#E9D9C8',
    cellError: '#F4B0A8',
    cellErrorText: '#8E2920',
    cellHint: '#D7E8D0',
    blockBg: '#6F5043',
    blockText: '#FCF9F4',
    success: '#5C8D62',
    warning: '#C98A3E',
    danger: '#C2544D',
  },
  'lavender-mist': {
    id: 'lavender-mist',
    name: 'Lavender Mist',
    description: 'Gentle lilac & dusty plum for evening focus',
    background: '#E7E3F0',
    surface: '#F9F7FC',
    surfaceAlt: '#DED7EC',
    cardBorder: '#C7BEDB',
    text: '#2F2840',
    textMuted: '#6D6482',
    primary: '#76649E',
    primaryText: '#FFFFFF',
    accent: '#E8B8C8',
    accentSoft: '#F7E3EA',
    gridBorder: '#5D4E80',
    gridLine: '#CCC4DF',
    cellBg: '#FCFBFF',
    cellGivenBg: '#EDE9F5',
    cellSelected: '#E6D6FA',
    cellPeer: '#EFEBF7',
    cellSameNumber: '#DCD3EE',
    cellError: '#F5B5C0',
    cellErrorText: '#8A283A',
    cellHint: '#D2ECDF',
    blockBg: '#5D4E80',
    blockText: '#F9F7FC',
    success: '#56937E',
    warning: '#C99649',
    danger: '#C4576B',
  },
  'midnight-slate': {
    id: 'midnight-slate',
    name: 'Slate Blue',
    description: 'Crisp Nordic blue & soft chalk',
    background: '#DCE4EC',
    surface: '#F6F9FC',
    surfaceAlt: '#E6EEF5',
    cardBorder: '#C0CEDB',
    text: '#1F2D3D',
    textMuted: '#5C6F82',
    primary: '#4A6FA5',
    primaryText: '#FFFFFF',
    accent: '#F0C975',
    accentSoft: '#FBF0D1',
    gridBorder: '#3B567D',
    gridLine: '#BDCBDA',
    cellBg: '#FFFFFF',
    cellGivenBg: '#EAF0F6',
    cellSelected: '#FCE9B8',
    cellPeer: '#E7EFF7',
    cellSameNumber: '#D2E2F2',
    cellError: '#F5B4B4',
    cellErrorText: '#8A2626',
    cellHint: '#CEEBD9',
    blockBg: '#3B567D',
    blockText: '#F6F9FC',
    success: '#468E73',
    warning: '#CF9B3D',
    danger: '#C75252',
  },
};

const DARK_THEMES: Record<ThemeId, MindGridPalette> = {
  'cozy-sage': {
    ...LIGHT_THEMES['cozy-sage'],
    background: '#1C2422',
    surface: '#25302D',
    surfaceAlt: '#2E3B37',
    cardBorder: '#3C4D48',
    text: '#E6ECE9',
    textMuted: '#9FB0A9',
    primary: '#7299B0',
    primaryText: '#131A1D',
    accent: '#E9C46A',
    accentSoft: '#3D3724',
    gridBorder: '#698696',
    gridLine: '#3B4A46',
    cellBg: '#232D2A',
    cellGivenBg: '#2C3834',
    cellSelected: '#4B4426',
    cellPeer: '#2B3835',
    cellSameNumber: '#314652',
    cellError: '#5D2C2A',
    cellErrorText: '#FFB4AC',
    cellHint: '#274436',
    blockBg: '#161E1C',
    blockText: '#D8E3DF',
  },
  'warm-oat': {
    ...LIGHT_THEMES['warm-oat'],
    background: '#221C18',
    surface: '#2D2520',
    surfaceAlt: '#382E28',
    cardBorder: '#4A3D35',
    text: '#F2EAE2',
    textMuted: '#B3A498',
    primary: '#D48466',
    primaryText: '#1D1410',
    accent: '#E2A86B',
    accentSoft: '#423222',
    gridBorder: '#8D6E5D',
    gridLine: '#473B33',
    cellBg: '#2A221D',
    cellGivenBg: '#352B25',
    cellSelected: '#4E3A26',
    cellPeer: '#342A24',
    cellSameNumber: '#47362B',
    cellError: '#5E2C28',
    cellErrorText: '#FFB3AC',
    cellHint: '#2A4230',
    blockBg: '#191411',
    blockText: '#EDE3D9',
  },
  'lavender-mist': {
    ...LIGHT_THEMES['lavender-mist'],
    background: '#1D1A26',
    surface: '#272333',
    surfaceAlt: '#312C40',
    cardBorder: '#443E57',
    text: '#ECE8F5',
    textMuted: '#A8A0BD',
    primary: '#9D89C7',
    primaryText: '#161221',
    accent: '#E8B8C8',
    accentSoft: '#3F2D38',
    gridBorder: '#7B6BA3',
    gridLine: '#413B54',
    cellBg: '#242030',
    cellGivenBg: '#2F2A3E',
    cellSelected: '#423663',
    cellPeer: '#2E293D',
    cellSameNumber: '#3D3559',
    cellError: '#5C2936',
    cellErrorText: '#FFB3C1',
    cellHint: '#274238',
    blockBg: '#15121D',
    blockText: '#E2DCF0',
  },
  'midnight-slate': {
    ...LIGHT_THEMES['midnight-slate'],
    background: '#151C24',
    surface: '#1E2833',
    surfaceAlt: '#263342',
    cardBorder: '#354557',
    text: '#E6EEF7',
    textMuted: '#96A8BA',
    primary: '#6D98D4',
    primaryText: '#0F1620',
    accent: '#F0C975',
    accentSoft: '#3E3622',
    gridBorder: '#58769C',
    gridLine: '#324254',
    cellBg: '#1C2530',
    cellGivenBg: '#24303E',
    cellSelected: '#473D22',
    cellPeer: '#232F3D',
    cellSameNumber: '#2C425C',
    cellError: '#5C292B',
    cellErrorText: '#FFB2B2',
    cellHint: '#244235',
    blockBg: '#10161D',
    blockText: '#DCE6F2',
  },
};

export function getPalette(themeId: ThemeId, colorMode: ColorMode): MindGridPalette {
  const map = colorMode === 'dark' ? DARK_THEMES : LIGHT_THEMES;
  return map[themeId] ?? map['cozy-sage'];
}

export const THEME_LIST: { id: ThemeId; name: string; swatch: string }[] = [
  { id: 'cozy-sage', name: 'Cozy Sage', swatch: '#5D7D91' },
  { id: 'warm-oat', name: 'Warm Oat', swatch: '#B56B4F' },
  { id: 'lavender-mist', name: 'Lavender Mist', swatch: '#76649E' },
  { id: 'midnight-slate', name: 'Slate Blue', swatch: '#4A6FA5' },
];
