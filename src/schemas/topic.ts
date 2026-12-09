import { z } from "zod";

export const topicIdSchema = z.uuid();

export const topicStatusSchema = z.enum(["draft", "active", "closed"]);
