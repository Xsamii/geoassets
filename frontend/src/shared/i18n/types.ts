import type { text } from './index';
export type Translate = (key: Parameters<typeof text>[1]) => string;
