// 宠物类型
export type PetType = "cat" | "dog";

// 基础形态
export type BaseShape =
  | "semi-enclosed"    // 半封闭
  | "open"             // 开放式
  | "irregular"        // 异形
  | "tower"            // 塔式（猫爬架）
  | "tunnel";          // 隧道式

// 附加结构选项
export type Addon =
  | "ramp"             // 斜坡
  | "fence"            // 围栏
  | "acrylic-window"   // 亚克力窗
  | "cushion"          // 内置软垫
  | "hammock"          // 吊床
  | "scratching-post"  // 猫抓柱
  | "food-bowl-slot"   // 食碗卡槽
  | "drawer";          // 抽屉收纳

// 木材偏好
export type WoodType =
  | "oak"              // 橡木
  | "walnut"           // 胡桃木
  | "pine"             // 松木
  | "cherry"           // 樱桃木
  | "bamboo"           // 竹材
  | "birch";           // 白桦木

// 表单数据
export interface FormData {
  petType: PetType;
  baseShape: BaseShape;
  addons: Addon[];
  woodType: WoodType;
  customPrompt: string;
}

// API 响应
export interface GenerateResponse {
  success: boolean;
  imageBase64?: string;
  optimizedPrompt?: string;
  error?: string;
}
