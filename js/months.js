// Twelve months, twelve skies. Each has its own dyes for the cloth, its own light over the mountains and its own weather.
// cloth    five dyes, taken from what is in season, repeated along the strings
// weather  what is in the air: [shape, amount, fall speed, sway, size, first colour, second colour]
import * as T from './vendor/three.min.js';

const sky = (top, mid, low, glow, land, field, ice, snow, haze, deep, more = {}) => ({ top, mid, low, glow, land, field, ice, snow, haze, deep, key: '#fff0d8', amb: '#a8d0f4', sun: [0.80, 0.72], shine: 0.55, cloud: 0.75, star: 0, moon: 0, power: 3.1, fill: 1, env: 0, from: [4.5, 7, 5], ...more });

export const WORLD = [
  { cloth: ['#d63a70', '#fbeedd', '#3f9a68', '#f7a92b', '#f3a3b7'], weather: ['petal', 0.5, 0.32, 1, 0.13, '#f08aa6', '#ffd9df'], // rhododendron
    sky: sky('#2a78c0', '#86c3e6', '#ffd6cd', '#ffe0b8', '#2f5f6a', '#8fae72', '#6a93c6', '#fff2ea', '#c9dcea', '#123a66') },
  { cloth: ['#f6a019', '#2b8fb8', '#fdf0cf', '#a5bd3f', '#ea6a3c'], weather: ['mote', 0.6, -0.05, 0.8, 0.07, '#ffe9a8', '#fff6d8'], // mango
    sky: sky('#1f77ab', '#86c8cf', '#ffdc97', '#ffd27a', '#47603f', '#a9a35a', '#7ba0bd', '#fff3d8', '#ead9ae', '#123f58', { key: '#ffe6b8', shine: 0.75, cloud: 0.4 }) },
  { cloth: ['#4a9f49', '#0f7f8a', '#eff0d4', '#bcd04c', '#4a82b8'], weather: ['rain', 0.75, 5.5, 0.15, 0.55, '#e8f6f4', '#ffffff'], // young rice
    sky: sky('#2a6a7c', '#82b3b4', '#d6e6cf', '#f2f3d6', '#1c5144', '#6fa657', '#7fa6ad', '#e6f0ea', '#bcd6cd', '#0b3a40', { key: '#eef5ea', amb: '#b7d8dc', shine: 0.25, cloud: 1, power: 2.5, fill: 1.1 }) },
  { cloth: ['#0f8a63', '#e6b43c', '#a8dcc0', '#0c5d62', '#c25a30'], weather: ['rain', 1, 6.5, 0.2, 0.7, '#dff2ec', '#ffffff'], // bangles and mehendi
    sky: sky('#1b5961', '#66a294', '#c5ddb4', '#e9f2cc', '#12463a', '#4f9350', '#729f9f', '#deefe4', '#a5cbb8', '#08332f', { key: '#eef5ea', amb: '#a9d6cc', shine: 0.25, cloud: 1, power: 2.4, fill: 1.1 }) },
  { cloth: ['#2c7bb6', '#f5b2c3', '#f4992f', '#f7f1e6', '#8c86cf'], weather: ['rain', 0.22, 4.6, 0.2, 0.45, '#ffffff', '#f6eaff'], // lotus
    sky: sky('#3568aa', '#97b6e2', '#f6cfdb', '#ffe3d6', '#33507a', '#7f9a86', '#8fa4d4', '#fbeef0', '#cdd3ea', '#1a3264', { cloud: 1 }) },
  { cloth: ['#1f74c9', '#f6cd35', '#fbf7ec', '#f0702f', '#45ad9a'], weather: ['kite', 0.05, 0, 1.6, 1.2, '#f6cd35', '#e8483a'], // kites and jamara
    sky: sky('#1059ae', '#69b4e9', '#e6f3f3', '#fff1c4', '#26566e', '#a7b45e', '#4a86c8', '#ffffff', '#b4d8ee', '#0a3268', { cloud: 0.5 }) },
  { cloth: ['#f79a10', '#c22b72', '#ffe2a4', '#3a4bab', '#ef6b22'], weather: ['glow', 0.45, -0.10, 0.7, 0.20, '#ffc05a', '#ff8f3a'], // marigold and lamplight
    sky: sky('#17296b', '#5b58a4', '#f79e6c', '#ffb45c', '#2a2a5c', '#6b4a78', '#5a64a8', '#f7c3a6', '#9a78a8', '#10144a', { key: '#ffcf9a', amb: '#a6a0e6', sun: [0.84, 0.44], shine: 0.8, cloud: 0.55, star: 0.7, power: 2.9, fill: 0.8, env: 1 }) },
  { cloth: ['#ebc259', '#7c3d6e', '#fbeed3', '#35705d', '#cb5b49'], weather: ['mote', 0.6, 0.04, 0.9, 0.08, '#ffe2a0', '#fff3d0'], // straw and wedding cloth
    sky: sky('#2f66a2', '#e4c696', '#ffb877', '#ffc56a', '#584a62', '#c9955a', '#9b8cb4', '#ffe0b0', '#f0c79a', '#2c2649', { key: '#ffd9a4', amb: '#c6c9ea', shine: 0.85, cloud: 0.6, env: 1 }) },
  { cloth: ['#24508a', '#c9e4ef', '#cf6b82', '#f8f1e4', '#5f97c4'], weather: ['snow', 0.28, 0.35, 0.8, 0.07, '#ffffff', '#eaf5ff'], // frost and wool
    sky: sky('#2f6496', '#a2c4da', '#f4ddd4', '#ffe6cf', '#34557a', '#8a9cae', '#7da3cb', '#f7fafc', '#cfdde8', '#14365e', { key: '#fff0dc', amb: '#b9d6f0', cloud: 0.55 }) },
  { cloth: ['#f7f8f8', '#4d9cc4', '#f2c257', '#4a5477', '#a2547f'], weather: ['snow', 0.8, 0.55, 0.9, 0.09, '#ffffff', '#eef6ff'], // snow, sesame and ghee
    sky: sky('#3f70a6', '#aecbe4', '#e6ebf2', '#fff0dc', '#4a6488', '#a8b4c4', '#86aed4', '#ffffff', '#d6e2ee', '#1b3a66', { key: '#fff6ea', amb: '#bcd8f4', cloud: 0.9 }) },
  { cloth: ['#ee97b8', '#2299a5', '#f6d552', '#fcf6ee', '#7a66c2'], weather: ['petal', 0.45, 0.28, 1.1, 0.12, '#ffc2d4', '#ffffff'], // plum blossom
    sky: sky('#2f68b2', '#a4bfe8', '#ffd2cc', '#ffdcc0', '#45587f', '#9ba392', '#8fa4d6', '#fff0f2', '#d3d3ea', '#1f2f68') },
  { cloth: ['#ef6f59', '#2497a2', '#fbc79c', '#5a3d78', '#f3b52e'], weather: ['mote', 0.8, 0.03, 1.8, 0.10, '#ffd0a8', '#fff0d8'], // dry wind and powder
    sky: sky('#22659a', '#eab094', '#ffc07a', '#ff9f58', '#4a3d64', '#a9647a', '#8f7aa8', '#ffd0ac', '#eeb094', '#2a2154', { key: '#ffcf9e', amb: '#c4b4dc', shine: 0.9, cloud: 0.7, env: 1 }) },
];
export const TODAY = '#c41a2c', MARIGOLD = '#ffa31a';
export const LIGHTS = WORLD.map(({ sky: s }) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, typeof v === 'string' ? new T.Color(v) : v])));
