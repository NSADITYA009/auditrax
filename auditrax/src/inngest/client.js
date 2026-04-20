import { Inngest } from "inngest";

export const inngest = new Inngest({ 
  id: "auditrax",
  isDev: process.env.NODE_ENV === "development",
});