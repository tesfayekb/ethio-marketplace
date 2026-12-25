import type { Messages } from "../types";
import { amAdmin } from "./am-admin";
import { amBase } from "./am-base";
import { amGuide } from "./am-guide";
import { amMail } from "./am-mail";
import { amMember } from "./am-member";

export const am: Messages = { ...amBase, ...amAdmin, ...amMember, ...amGuide, ...amMail };

export default am;
