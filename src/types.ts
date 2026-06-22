export interface MaterialPrice {
  name: string;
  price: number;
  change: number; 
  unit: string;
}

export interface CommodityGroup {
  category: string;
  changeText: string;
  isPositive: boolean;
  items: MaterialPrice[];
  icon: string;
}

export interface Supplier {
  id: string;
  name: string;
  rating: number;
  status: "充足" | "緊張" | "缺貨";
  basePrice: number;
  avatarLetter: string;
}

export interface MatchResult {
  name: string;
  matchScore: number;
  badge: string;
  contractType: string;
  logisticsPeriod: string;
  rating: string;
  imageUrl: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  citations?: string[];
  escalationNotice?: {
    title: string;
    description: string;
    section: string;
  };
  taxNotice?: {
    title: string;
    description: string;
    source: string;
  };
  groundingMetadata?: {
    webSearchQueries?: string[];
    groundingChunks?: Array<{ web: { title: string; uri: string } }>;
  };
}
