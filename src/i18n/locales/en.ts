import { enAdmin } from "./en-admin";
import { enBase } from "./en-base";
import { enGuide } from "./en-guide";
import { enMail } from "./en-mail";
import { enMember } from "./en-member";

// The whole English catalogue: the first-paint part and the strings layers (DEC-231, DEC-258, D313's guide layer, lovable-lx2 part 2b's mail layer); tests, scripts and the strings console read it, the first paint reads en-base.ts only.
export const en = { ...enBase, ...enAdmin, ...enMember, ...enGuide, ...enMail } as const;

export default en;
