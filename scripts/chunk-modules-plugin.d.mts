import type { Plugin } from "vite";

export function moduleKey(id: string, root: string): string;
export const SERVER_ENVIRONMENTS: string[];
export function chunkModulesPlugin(options: { file: string; root: string }): Plugin;
export function serverModulesPlugin(options: { file: string; root: string }): Plugin;
