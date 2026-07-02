export interface Message {
  id: string;
  sender: "user" | "jarvis";
  content: string;
  timestamp: string;
  isVoice?: boolean;
}

export interface Diagnostics {
  status: "nominal" | "degraded" | "critical";
  cpuUsage: number;
  memoryFree: number;
  memoryTotal: number;
  coreTemp: number;
  responseTime: number;
  timestamp: string;
}

export interface ArmorMark {
  id: string;
  name: string;
  generation: string;
  powerLevel: number;
  status: "active" | "standby" | "maintenance";
  weapons: string[];
  thrusterOutput: number;
  specialAbility: string;
}

export interface Protocol {
  id: string;
  name: string;
  description: string;
  status: "idle" | "armed" | "active" | "deactivated";
  type: "combat" | "system" | "defense" | "support";
  responsePrompt: string;
}
